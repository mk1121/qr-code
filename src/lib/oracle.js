import oracledb from 'oracledb';

// Initialize Oracle Client if needed (optional for Thin mode which is default in node-oracledb 6+)
// try {
//   oracledb.initOracleClient({ libDir: process.env.ORACLE_CLIENT_LIB_DIR });
// } catch (err) {
//   console.error('Whoops!');
//   console.error(err);
//   process.exit(1);
// }

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECTION_STRING, // e.g. "localhost:1521/XEPDB1"
};

export async function verifyBarcode(barcode) {
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);

        const result = await connection.execute(
            `SELECT product_name, status, product_image, distributed_by FROM products WHERE barcode = :barcode`,
            [barcode],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT,
                fetchInfo: { PRODUCT_IMAGE: { type: oracledb.BUFFER } }, // Automatically fetch BLOB as Buffer
            }
        );

        if (result.rows.length > 0) {
            const product = result.rows[0];
            let imageBase64 = null;

            if (product.PRODUCT_IMAGE) {
                // Convert Buffer to Base64 string
                const b64 = product.PRODUCT_IMAGE.toString('base64');
                // Assume JPEG for simplicity, or we could store mime type. Defaulting to generic image.
                imageBase64 = `data:image/jpeg;base64,${b64}`;
            }

            return {
                success: true,
                product: {
                    name: product.PRODUCT_NAME,
                    status: product.STATUS,
                    image: imageBase64,
                    distributedBy: product.DISTRIBUTED_BY,
                },
            };
        } else {
            return { success: false, message: 'Product not found' };
        }
    } catch (err) {
        console.error('Database Error:', err);
        return { success: false, message: 'Database connection failed' };
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('Error closing connection:', err);
            }
        }
    }
}
