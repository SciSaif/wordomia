import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const PrivacyPolicy: React.FC = () => {
    const lastUpdated = "December 6, 2025";

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {/* Back button */}
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors mb-8"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Home
                </Link>

                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 sm:p-10 border border-white/10">
                    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                        Privacy Policy
                    </h1>
                    <p className="text-purple-300 mb-8">
                        Last updated: {lastUpdated}
                    </p>

                    <div className="space-y-8 text-gray-200">
                        {/* Introduction */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                1. Introduction
                            </h2>
                            <p className="leading-relaxed">
                                Welcome to Wordomia ("we," "our," or "us"). We
                                are committed to protecting your privacy and
                                ensuring the security of your personal
                                information. This Privacy Policy explains how we
                                collect, use, disclose, and safeguard your
                                information when you use our word puzzle game
                                application ("App") and website ("Service").
                            </p>
                        </section>

                        {/* Information We Collect */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                2. Information We Collect
                            </h2>

                            <h3 className="text-lg font-medium text-purple-200 mb-2 mt-4">
                                2.1 Information You Provide
                            </h3>
                            <p className="leading-relaxed mb-3">
                                When you create an account, we may collect:
                            </p>
                            <ul className="list-disc list-inside space-y-1 ml-4">
                                <li>Email address</li>
                                <li>Username</li>
                                <li>Password (stored securely using encryption)</li>
                                <li>
                                    Profile information (name, avatar/profile
                                    picture)
                                </li>
                            </ul>

                            <h3 className="text-lg font-medium text-purple-200 mb-2 mt-4">
                                2.2 Information from Third-Party Services
                            </h3>
                            <p className="leading-relaxed">
                                If you choose to sign in using Google Sign-In,
                                we receive your email address, name, and profile
                                picture from Google. We do not access any other
                                information from your Google account.
                            </p>

                            <h3 className="text-lg font-medium text-purple-200 mb-2 mt-4">
                                2.3 Automatically Collected Information
                            </h3>
                            <p className="leading-relaxed mb-3">
                                We automatically collect certain information
                                when you use our Service:
                            </p>
                            <ul className="list-disc list-inside space-y-1 ml-4">
                                <li>
                                    Anonymous guest identifier (for users who
                                    don't create an account)
                                </li>
                                <li>Visit count and last visit timestamp</li>
                                <li>Game progress and scores</li>
                                <li>Words discovered during gameplay</li>
                            </ul>
                        </section>

                        {/* How We Use Your Information */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                3. How We Use Your Information
                            </h2>
                            <p className="leading-relaxed mb-3">
                                We use the information we collect to:
                            </p>
                            <ul className="list-disc list-inside space-y-1 ml-4">
                                <li>Provide, maintain, and improve our Service</li>
                                <li>
                                    Create and manage your account
                                </li>
                                <li>Save your game progress and achievements</li>
                                <li>
                                    Display leaderboards and Hall of Fame features
                                </li>
                                <li>
                                    Analyze usage patterns to improve user
                                    experience
                                </li>
                                <li>
                                    Communicate with you about updates or changes
                                    to our Service
                                </li>
                                <li>
                                    Ensure the security and integrity of our
                                    Service
                                </li>
                            </ul>
                        </section>

                        {/* Data Storage and Security */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                4. Data Storage and Security
                            </h2>
                            <p className="leading-relaxed">
                                We implement appropriate technical and
                                organizational measures to protect your personal
                                information against unauthorized access,
                                alteration, disclosure, or destruction. Your
                                password is encrypted using industry-standard
                                hashing algorithms. However, no method of
                                transmission over the Internet or electronic
                                storage is 100% secure.
                            </p>
                        </section>

                        {/* Data Sharing */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                5. Data Sharing and Disclosure
                            </h2>
                            <p className="leading-relaxed mb-3">
                                We do not sell, trade, or rent your personal
                                information to third parties. We may share your
                                information only in the following circumstances:
                            </p>
                            <ul className="list-disc list-inside space-y-1 ml-4">
                                <li>
                                    <strong>Public Features:</strong> Your
                                    username and game scores may be displayed on
                                    public leaderboards
                                </li>
                                <li>
                                    <strong>Service Providers:</strong> We may
                                    share information with trusted third-party
                                    service providers who assist us in operating
                                    our Service (e.g., hosting providers)
                                </li>
                                <li>
                                    <strong>Legal Requirements:</strong> We may
                                    disclose information if required by law or in
                                    response to valid legal processes
                                </li>
                            </ul>
                        </section>

                        {/* Third-Party Services */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                6. Third-Party Services
                            </h2>
                            <p className="leading-relaxed">
                                Our Service uses Google Sign-In for
                                authentication. When you use Google Sign-In,
                                Google's Privacy Policy applies to the
                                information they collect. We encourage you to
                                review Google's Privacy Policy at{" "}
                                <a
                                    href="https://policies.google.com/privacy"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-purple-400 hover:text-purple-300 underline"
                                >
                                    https://policies.google.com/privacy
                                </a>
                                .
                            </p>
                        </section>

                        {/* Children's Privacy */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                7. Children's Privacy
                            </h2>
                            <p className="leading-relaxed">
                                Wordomia is a word puzzle game that may be
                                enjoyed by users of all ages. We do not
                                knowingly collect personal information from
                                children under the age of 13 without parental
                                consent. If you are a parent or guardian and
                                believe your child has provided us with personal
                                information without your consent, please contact
                                us at the email address below, and we will take
                                steps to delete such information.
                            </p>
                        </section>

                        {/* Your Rights */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                8. Your Rights and Choices
                            </h2>
                            <p className="leading-relaxed mb-3">
                                You have the following rights regarding your
                                personal information:
                            </p>
                            <ul className="list-disc list-inside space-y-1 ml-4">
                                <li>
                                    <strong>Access:</strong> You can access your
                                    account information at any time through the
                                    App
                                </li>
                                <li>
                                    <strong>Update:</strong> You can update your
                                    profile information through your account
                                    settings
                                </li>
                                <li>
                                    <strong>Delete:</strong> You can request
                                    deletion of your account and associated data
                                    by visiting our{" "}
                                    <Link
                                        to="/account-deletion"
                                        className="text-purple-400 hover:text-purple-300 underline"
                                    >
                                        Account Deletion page
                                    </Link>
                                </li>
                                <li>
                                    <strong>Play Without Account:</strong> You
                                    can use our Service without creating an
                                    account, though some features may be limited
                                </li>
                            </ul>
                        </section>

                        {/* Data Retention */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                9. Data Retention
                            </h2>
                            <p className="leading-relaxed">
                                We retain your personal information for as long
                                as your account is active or as needed to
                                provide you with our Service. If you request
                                account deletion, we will delete your personal
                                information within 30 days, except where we are
                                required to retain it for legal purposes.
                            </p>
                        </section>

                        {/* Changes to Privacy Policy */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                10. Changes to This Privacy Policy
                            </h2>
                            <p className="leading-relaxed">
                                We may update this Privacy Policy from time to
                                time. We will notify you of any changes by
                                posting the new Privacy Policy on this page and
                                updating the "Last updated" date. We encourage
                                you to review this Privacy Policy periodically.
                            </p>
                        </section>

                        {/* Contact Us */}
                        <section>
                            <h2 className="text-xl font-semibold text-white mb-3">
                                11. Contact Us
                            </h2>
                            <p className="leading-relaxed">
                                If you have any questions or concerns about this
                                Privacy Policy or our data practices, please
                                contact us at:
                            </p>
                            <p className="mt-3 text-purple-300">
                                <strong>Email:</strong>{" "}
                                <a
                                    href="mailto:support@wordomia.com"
                                    className="text-purple-400 hover:text-purple-300 underline"
                                >
                                    support@wordomia.com
                                </a>
                            </p>
                        </section>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-8 text-purple-300 text-sm">
                    © {new Date().getFullYear()} Wordomia. All rights reserved.
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;

