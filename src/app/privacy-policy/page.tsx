"use client";

import { useWebsiteConfig } from "@/context/webconfig-context";
import React from "react";

const PrivacyPolicy = () => {
  const { config } = useWebsiteConfig();
  const restaurantName = config.restaurantName;
  const phone = config.contactInfo?.phone;
  const email = config.contactInfo?.email;
  const legalEntityName = config?.legalEntityName;

  return (
    <main className="max-w-screen-2xl mx-auto mt-4 font-montserrat">
      <h1 className="text-xl md:text-4xl font-semibold bg-primary text-white font-montserrat py-6 md:py-10 px-4 rounded-lg">
        Privacy Policy
      </h1>

      <section className="py-4 space-y-10 px-4 md:px-0 text-sm md:text-base text-justify">
        <div className="font-montserrat">
          <span className="font-semibold">Effective Date: May 1st, 2025 </span>{" "}
          <br />
          This Privacy Policy explains how{" "}
          <span className="font-semibold">{restaurantName}</span>, operated by{" "}
          <span className="font-semibold">{legalEntityName}</span>, (“we,ˮ
          “us,ˮ or “ourˮ) collects, uses, and protects your personal information
          when you visit our website or place an order through our site, which
          is powered by <span className="font-semibold">Ohana Tech, Inc.</span>{" "}
          (doing business as <span className="font-semibold">Ohana</span>).
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Information We Collect
          </h2>
          <p>
            We may collect the following types of personal information when you
            interact with our website:
          </p>
          <br />
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <span className="font-semibold">Contact Information:</span> Name,
              email address, phone number
            </li>
            <li>
              <span className="font-semibold">Order Details:</span> Food items
              ordered, delivery or pickup preferences
            </li>
            <li>
              <span className="font-semibold">Payment Info:</span> Processed
              securely through Stripe (we do not store full card details)
            </li>
            <li>
              <span className="font-semibold">Delivery Info:</span> Address and
              special instructions (shared with delivery partners such as Uber)
            </li>
            <li>
              <span className="font-semibold">Date of Birth:</span> For birthday
              rewards or age verification
            </li>
            <li>
              <span className="font-semibold">Loyalty & Rewards Info:</span>{" "}
              Points balance, redemptions, and transaction history
            </li>
            <li>
              <span className="font-semibold">Device & Usage Info:</span> IP
              address, browser type, and interactions with the site
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            How We Use Your Information
          </h2>
          <p>We use your information to:</p>
          <br />
          <ul className="list-disc pl-6 space-y-2">
            <li>Fulfill orders and provide customer service</li>
            <li>Process secure payments</li>
            <li>Manage your participation in our loyalty program</li>
            <li>
              Send you order confirmations, updates, and account-related
              messages
            </li>
            <li>Send promotional emails or texts (with your consent)</li>
            <li>Improve our website and offerings</li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Sharing Your Information
          </h2>
          <p>We do not sell your personal data. We may share your data with:</p>
          <br />
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <span className="font-semibold">Service Providers:</span>{" "}
              Companies that help us operate our website, process payments,
              fulfill deliveries, provide customer support, or send marketing
              communications.
            </li>
            <li>
              <span className="font-semibold">Platform Provider:</span> Our
              website is powered by a third-party platform that hosts and
              manages site functionality
            </li>
            <li>
              <span className="font-semibold">Legal Authorities:</span> If
              required by law, regulation, or legal process.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Your Choices</h2>
          <p>You can:</p>
          <br />
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Opt out of marketing emails at any time via the unsubscribe link
            </li>
            <li>
              Reply “STOPˮ to SMS messages to opt out of text communications
            </li>
            <li>
              Access, update, or delete your personal data by contacting us
              directly
            </li>
          </ul>
          If you are a California resident, you have rights under the California
          Consumer Privacy Act (CCPA) to request access to or deletion of your
          personal information.
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Cookies and Tracking
          </h2>
          <p>
            We and our service providers may use cookies and similar
            technologies to improve website performance, understand user
            behavior, and personalize your experience. You can manage your
            cookie preferences through your browser settings
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Security</h2>
          <p>
            We use reasonable safeguards to protect your data, including
            encrypted connections and secure third-party processors. However, no
            system is 100% secure.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Childrenʼs Privacy
          </h2>
          <p>
            Our website is not directed to children under the age of 13, and we
            do not knowingly collect data from minors
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Accessibility</h2>
          <p>
            We are committed to providing a website that is accessible to all
            users, including those with disabilities. We are actively working to
            improve our siteʼs compatibility with recognized accessibility
            standards such as{" "}
            <span className="font-semibold">WCAG 2.1 Level AA.</span> If you
            experience difficulty accessing content or need assistance, please
            contact us using the information below.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Changes to This Policy
          </h2>
          <p>
            We may update this Privacy Policy from time to time. If we make
            significant changes, we will notify you via email or through the
            website.
          </p>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">
            Technology Partner Disclosure
          </h2>
          <p>
            This website is built and hosted by Ohana Tech, Inc., doing business
            as Ohana, our third-party technology partner. Ohana may use cookies
            and process certain customer data as part of the platform services.
            Learn more about:
          </p>
          <br />
          <ul className="list-disc pl-6 space-y-1">
            <li className="font-semibold">
              <a
                href="https://www.pickohana.com/policy-cookies"
                target="_blank"
              >
                Ohana's Cookie Policy
              </a>
            </li>
            <li className="font-semibold">
              <a
                href="https://www.pickohana.com/privacy-policy"
                target="_blank"
              >
                Ohana's Privacy Policy
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg md:text-2xl font-semibold">Contact Us</h2>
          <p>
            If you have any questions or concerns about this Privacy Policy,
            please contact us at:
          </p><br />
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

export default PrivacyPolicy;
