import { useState } from "react";

const plans = [
  {
    name: "Starter",
    price: "$9",
    period: "month",
    description: "Perfect for students and hobbyists starting out.",
    features: [
      "Up to 3 active projects",
      "Basic AI prompts",
      "Live preview link",
      "Community support"
    ],
    cta: "Start free trial",
    popular: false
  },
  {
    name: "Pro",
    price: "$29",
    period: "month",
    description: "Best for developers and creators who need unlimited power.",
    features: [
      "Unlimited active projects",
      "Advanced AI models",
      "Custom domains",
      "Priority email support",
      "Collaborative editing"
    ],
    cta: "Upgrade to Pro",
    popular: true
  },
  {
    name: "Enterprise",
    price: "$99",
    period: "month",
    description: "Designed for large teams requiring high security and scale.",
    features: [
      "Everything in Pro",
      "Custom SLA & support",
      "SSO & advanced security",
      "Dedicated account manager",
      "Custom AI model fine-tuning"
    ],
    cta: "Contact Sales",
    popular: false
  }
];

export function App() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");

  return (
    <main className="project-page">
      <section className="hero">
        <p className="kicker">Pricing Plans</p>
        <h1>Simple, transparent pricing.</h1>
        <p className="lede">
          Choose the plan that is right for you. All plans include 14 days free trial to get started.
        </p>

        <div className="billing-toggle">
          <button 
            className={billingPeriod === "monthly" ? "active" : ""}
            onClick={() => setBillingPeriod("monthly")}
          >
            Monthly
          </button>
          <button 
            className={billingPeriod === "yearly" ? "active" : ""}
            onClick={() => setBillingPeriod("yearly")}
          >
            Yearly (Save 20%)
          </button>
        </div>

        <div className="pricing-grid">
          {plans.map((plan) => {
            const calculatedPrice = billingPeriod === "yearly" 
              ? `$${Math.round(parseInt(plan.price.replace("$", "")) * 0.8 * 12)}`
              : plan.price;
            const calculatedPeriod = billingPeriod === "yearly" ? "year" : "month";

            return (
              <div key={plan.name} className={`pricing-card ${plan.popular ? "popular" : ""}`}>
                {plan.popular && <span className="badge">Most Popular</span>}
                <h2>{plan.name}</h2>
                <p className="plan-desc">{plan.description}</p>
                <div className="price-container">
                  <span className="price">{calculatedPrice}</span>
                  <span className="period">/{calculatedPeriod}</span>
                </div>
                <button className={`cta-button ${plan.popular ? "primary" : "secondary"}`}>
                  {plan.cta}
                </button>
                <ul className="features-list">
                  {plan.features.map((feature, i) => (
                    <li key={i}>
                      <span className="checkmark">✓</span> {feature}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}