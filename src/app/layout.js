import './globals.css';

export const metadata = {
    title: 'QR Code Verifier',
    description: 'Verify product authenticity using QR codes',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
