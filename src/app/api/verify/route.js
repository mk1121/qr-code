import { NextResponse } from 'next/server';
import { verifyBarcode } from '@/lib/oracle';

export async function POST(request) {
    try {
        const { barcode } = await request.json();

        if (!barcode) {
            return NextResponse.json(
                { success: false, message: 'Barcode is required' },
                { status: 400 }
            );
        }

        const result = await verifyBarcode(barcode);

        if (result.success) {
            return NextResponse.json(result);
        } else {
            return NextResponse.json(result, { status: 404 });
        }
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json(
            { success: false, message: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
