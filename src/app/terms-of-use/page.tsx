"use client";

import Link from "next/link";
import { useWebsiteConfig } from "@/context/webconfig-context";

const TermsOfUse = () => {
  const { config } = useWebsiteConfig();
  const restaurantName = config.restaurantName;
  const phone = config.contactInfo?.phone;
  const email = config.contactInfo?.email;
  const legalEntityName = config?.legalEntityName;

  return (
    <main className="max-w-screen-2xl mx-auto mt-4 font-montserrat">
      <h1 className="text-xl md:text-4xl font-semibold bg-primary text-white font-montserrat py-6 md:py-10 px-4 rounded-lg">
        Terms of Use
      </h1>

      <section className="py-4 space-y-10 px-4 md:px-0 text-sm md:text-base text-justify">
        <div className="font-montserrat">
          <span className="font-semibold">Effective Date: May 1st, 2025 </span>{" "}
          <br />
          Welcome to the website of{" "}
          <span className="font-semibold">{restaurantName}</span>, operated by{" "}
          <span className="font-semibold">{legalEntityName}</span>, (“we,ˮ
          “us,ˮ or “ourˮ) These Terms of Use govern your access to and use of
          our website, including ordering, account management, rewards, and
          communications. By using our site, you agree to these Terms. If you do
          not agree, please do not use the site.
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Use of This Website
          </h2>
          <p>
            This website allows you to browse our menu, place orders, create an
            account, and participate in our loyalty program. You agree to use
            this site for lawful, personal, and non-commercial purposes only.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">User Accounts</h2>
          <p>
            Some features may require you to create an account. You agree to
            provide accurate information and keep your login credentials secure.
            You are responsible for all activity under your account.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Orders and Payments
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>All orders are subject to availability and confirmation.</li>
            <li>
              Payments are processed securely through a third-party provider.
            </li>
            <li>
              We reserve the right to cancel any order or refuse service at our
              discretion.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Rewards Program</h2>
          <p>
            By creating an account, you will be automatically enrolled in our
            rewards program. Participation is free and provides access to
            exclusive offers, points, and redemption options.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Earning Points</h2>
          <p>
            Points may be earned by placing orders, joining promotions, or
            completing select actions (e.g., referrals or profile updates).
            Points awarded and conditions may vary by promotion.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Redeeming Points
          </h2>
          <p>
            Points may be redeemed for eligible items or offers shown on the
            website. Points:
          </p>
          <br />
          <ul className="list-disc pl-6 space-y-2">
            <li>Have no cash value</li>
            <li>Cannot be transferred</li>
            <li>May be subject to minimum redemption thresholds</li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Expiration & Adjustments
          </h2>
          <p>We reserve the right to:</p>
          <br />
          <ul className="list-disc pl-6 space-y-2">
            <li>Set expiration dates for unused points</li>
            <li>Adjust points due to cancellations, returns, or fraud</li>
            <li>Modify or end the program at any time without notice</li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Rewards Communications
          </h2>
          <p>
            As a member of our rewards program, you may receive promotional
            emails or SMS messages about your points, available offers, and
            special events. You can opt out of promotional messages at any time
            by clicking “unsubscribeˮ in emails or replying “STOPˮ to texts.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Communications</h2>
          <p>
            By signing up or creating an account, you agree to receive
            account-related emails and SMS messages, including order updates and
            rewards notifications. You may receive promotional messages if you
            opt in and can opt out at any time by clicking “unsubscribeˮ in
            emails or replying “STOPˮ to SMS messages.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Intellectual Property
          </h2>
          <p>
            All content on this site — including logos, menus, images, and text
            — is owned by {restaurantName} or licensed for use. You may not
            copy, distribute, or use any content without permission.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Privacy</h2>
          <p>
            Your use of this site is also subject to our{" "}
            <Link
              href="/privacy-policy"
              className="underline hover:text-primary"
              target="_blank"
            >
              Privacy Policy
            </Link>
            , which explains how we collect and use your personal information.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Disclaimers</h2>
          <p>
            This site and its content are provided “as is.ˮ We do not guarantee
            availability, accuracy, or error-free performance.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Limitation of Liability
          </h2>
          <p>
            We are not liable for indirect or consequential damages. Our total
            liability is limited to the amount you paid (if any) for an order
            placed through our website.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Changes</h2>
          <p>
            We may update these Terms from time to time. Continued use of the
            site after changes means you accept the revised Terms.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Contact</h2>
          <p>If you have questions or concerns, contact us at:</p>
          <br />
          <div className="flex flex-col">
            {restaurantName}
            {phone && <span>Phone: {phone}</span>}
            {email && <span>Email: {email}</span>}
          </div>
        </div>
      </section>
    </main>
  );
};

export default TermsOfUse;
