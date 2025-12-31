```sql
-- schema.sql FOR ORACLE DATABASE

CREATE TABLE products (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    barcode VARCHAR2(50) UNIQUE NOT NULL,
    product_name VARCHAR2(255) NOT NULL,
    status VARCHAR2(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRODUCT_IMAGE BLOB,
    DISTRIBUTED_BY VARCHAR2(255)
);

-- Dummy Data
INSERT INTO products (barcode, product_name, status) VALUES ('1234567890', 'Premium Green Tea', 'ACTIVE');
INSERT INTO products (barcode, product_name, status) VALUES ('1122334455', 'Smartphone Holder', 'INACTIVE');
INSERT INTO products (barcode, product_name, status) VALUES ('9988776655', 'Wireless Mouse', 'ACTIVE');
INSERT INTO products (barcode, product_name, status) VALUES ('5544332211', 'Gaming Keyboard', 'ACTIVE');
INSERT INTO products (barcode, product_name, status) VALUES ('0987654321', 'Organic Coffee Beans', 'ACTIVE');

COMMIT;
