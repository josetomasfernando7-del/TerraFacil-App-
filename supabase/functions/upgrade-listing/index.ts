import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import Stripe from "https://esm.sh/stripe@18.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[UPGRADE-LISTING] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // 1. Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header provided");
    }
    logStep("Authorization header found");

    // Create Supabase client with ANON_KEY for authentication
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    
    if (userError || !userData?.user) {
      throw new Error("Unauthorized: Invalid or expired token");
    }
    
    const authenticatedUserId = userData.user.id;
    logStep("User authenticated", { userId: authenticatedUserId });

    // 2. Get listing ID from request
    const { listingId, sessionId } = await req.json();
    
    if (!listingId) {
      throw new Error("Listing ID is required");
    }
    logStep("Listing ID received", { listingId });

    // 3. Verify ownership of the listing
    const { data: listing, error: listingError } = await supabaseClient
      .from("listings")
      .select("user_id, title, is_premium")
      .eq("id", listingId)
      .single();

    if (listingError || !listing) {
      throw new Error("Listing not found");
    }

    if (listing.user_id !== authenticatedUserId) {
      logStep("Authorization failed: User does not own listing", {
        listingUserId: listing.user_id,
        authenticatedUserId
      });
      throw new Error("Not authorized: You can only upgrade your own listings");
    }
    logStep("Ownership verified", { listingTitle: listing.title });

    // 4. Verify payment via Stripe
    if (!sessionId) {
      throw new Error("Payment session ID is required");
    }

    // Initialize Stripe to verify the payment
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Retrieve the checkout session from Stripe
    const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
    
    logStep("Stripe session retrieved", { 
      status: stripeSession.payment_status,
      amount: stripeSession.amount_total 
    });

    // Verify payment was successful
    if (stripeSession.payment_status !== "paid") {
      throw new Error("Payment not completed. Please complete payment first.");
    }

    // Verify the listing ID in metadata matches
    if (stripeSession.metadata?.listing_id !== listingId) {
      throw new Error("Payment session does not match this listing");
    }

    // Verify the user ID in metadata matches
    if (stripeSession.metadata?.user_id !== authenticatedUserId) {
      throw new Error("Payment session does not belong to this user");
    }

    logStep("Payment verified successfully", { 
      amountPaid: stripeSession.amount_total,
      currency: stripeSession.currency 
    });

    // 5. Upgrade the listing to premium
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const { data: upgradedListing, error: updateError } = await supabaseClient
      .from("listings")
      .update({
        is_premium: true,
        premium_expires_at: expiresAt.toISOString(),
      })
      .eq("id", listingId)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    logStep("Listing upgraded successfully", { 
      listingId,
      expiresAt: expiresAt.toISOString() 
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        listing: upgradedListing 
      }), 
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logStep("ERROR", { message: errorMessage });
    
    return new Response(
      JSON.stringify({ error: errorMessage }), 
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
