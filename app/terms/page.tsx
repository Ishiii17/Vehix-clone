export default function TermsPage() {
    return (
        <div className="max-w-3xl mx-auto py-16 px-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Terms of Service</h1>

            <div className="prose prose-gray max-w-none space-y-6 text-gray-700">
                <p>
                    Welcome to Vehix, the car rental booking platform operated by Queen Rent A Car Cebu. By using our service, you agree to the following terms.
                </p>

                <h2 className="text-xl font-semibold text-gray-900">1. Rental Agreement</h2>
                <p>
                    All vehicle rentals are subject to a separate rental agreement signed at the time of pickup. You must be at least 21 years old and hold a valid driver&apos;s license to rent a vehicle.
                </p>

                <h2 className="text-xl font-semibold text-gray-900">2. Booking &amp; Cancellation</h2>
                <p>
                    Reservations are subject to vehicle availability. Cancellations made less than 24 hours before the scheduled pickup may incur a fee. Reservation fees are non-refundable unless otherwise stated.
                </p>

                <h2 className="text-xl font-semibold text-gray-900">3. Vehicle Use</h2>
                <p>
                    Vehicles must be used lawfully and returned in the same condition as received, with normal wear and tear excepted. The renter is responsible for any traffic violations incurred during the rental period.
                </p>

                <h2 className="text-xl font-semibold text-gray-900">4. Liability</h2>
                <p>
                    Queen Rent A Car Cebu is not liable for personal belongings left in vehicles or for indirect damages arising from vehicle breakdowns or delays.
                </p>

                <h2 className="text-xl font-semibold text-gray-900">5. Changes to Terms</h2>
                <p>
                    We may update these terms from time to time. Continued use of the platform constitutes acceptance of the revised terms.
                </p>

                <p className="text-sm text-gray-500 pt-4 border-t border-gray-200">
                    Last updated: March 2026
                </p>
            </div>
        </div>
    );
}
