-- ============================================================================
-- FINISH LOGISTICS DATABASE SCHEMA (PostgreSQL / Supabase)
-- Version 2.0.0 - Production-ready schema with audit logging & payment sequence
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER', 'ADMIN', 'AGENT')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRICING RULES TABLE
CREATE TABLE IF NOT EXISTS pricing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    destination_zone VARCHAR(50) NOT NULL,
    weight_min_kg NUMERIC(10, 3) NOT NULL,
    weight_max_kg NUMERIC(10, 3) NOT NULL,
    base_price NUMERIC(12, 2) NOT NULL,
    price_per_kg NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'NGN',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Default Pricing Rules
INSERT INTO pricing_rules (destination_zone, weight_min_kg, weight_max_kg, base_price, price_per_kg)
VALUES 
    ('ZONE_1_LOCAL', 0.000, 2.000, 3500.00, 0.00),
    ('ZONE_1_LOCAL', 2.000, 10.000, 3500.00, 800.00),
    ('ZONE_1_LOCAL', 10.000, 30.000, 9900.00, 650.00),
    ('ZONE_1_LOCAL', 30.000, 999999.000, 22900.00, 500.00),
    ('ZONE_2_NATIONAL', 0.000, 2.000, 6500.00, 0.00),
    ('ZONE_2_NATIONAL', 2.000, 10.000, 6500.00, 1500.00),
    ('ZONE_2_NATIONAL', 10.000, 30.000, 18500.00, 1200.00),
    ('ZONE_2_NATIONAL', 30.000, 999999.000, 42500.00, 950.00),
    ('ZONE_3_REGIONAL', 0.000, 2.000, 22000.00, 0.00),
    ('ZONE_3_REGIONAL', 2.000, 10.000, 22000.00, 4500.00),
    ('ZONE_3_REGIONAL', 10.000, 30.000, 58000.00, 3800.00),
    ('ZONE_3_REGIONAL', 30.000, 999999.000, 134000.00, 3000.00),
    ('ZONE_4_INTERNATIONAL', 0.000, 1.000, 45000.00, 0.00),
    ('ZONE_4_INTERNATIONAL', 1.000, 5.000, 45000.00, 12000.00),
    ('ZONE_4_INTERNATIONAL', 5.000, 20.000, 93000.00, 9500.00),
    ('ZONE_4_INTERNATIONAL', 20.000, 999999.000, 235500.00, 7800.00)
ON CONFLICT DO NOTHING;

-- 4. SHIPMENTS TABLE
CREATE TABLE IF NOT EXISTS shipments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tracking_number VARCHAR(100) UNIQUE NOT NULL,
    customer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    sender_info JSONB NOT NULL,
    recipient_info JSONB NOT NULL,
    goods_info JSONB NOT NULL,
    declared_weight NUMERIC(10, 3) NOT NULL,
    declared_weight_unit VARCHAR(5) NOT NULL DEFAULT 'kg',
    declared_weight_kg NUMERIC(10, 3) NOT NULL,
    verified_weight_kg NUMERIC(10, 3),
    volumetric_weight_kg NUMERIC(10, 3),
    billable_weight_kg NUMERIC(10, 3) NOT NULL,
    price_estimated NUMERIC(12, 2) NOT NULL,
    price_final NUMERIC(12, 2),
    amount_paid NUMERIC(12, 2) DEFAULT 0.00,
    balance_due NUMERIC(12, 2) DEFAULT 0.00,
    shipment_status VARCHAR(50) NOT NULL DEFAULT 'AWAITING_VERIFICATION' CHECK (
        shipment_status IN (
            'AWAITING_VERIFICATION',
            'VERIFIED',
            'AWAITING_PAYMENT',
            'AWAITING_ADDITIONAL_PAYMENT',
            'APPROVED',
            'IN_TRANSIT',
            'OUT_FOR_DELIVERY',
            'DELIVERED',
            'CANCELLED',
            'EXCEPTION'
        )
    ),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'PENDING' CHECK (
        payment_status IN (
            'PENDING',
            'PARTIALLY_PAID',
            'PAID',
            'OVERPAID',
            'REFUNDED'
        )
    ),
    service_tier VARCHAR(50) DEFAULT 'STANDARD',
    destination_zone VARCHAR(50) DEFAULT 'ZONE_2_NATIONAL',
    admin_notes TEXT,
    verification_notes TEXT,
    current_location VARCHAR(255) NOT NULL DEFAULT 'Finish Logistics Hub',
    estimated_delivery TIMESTAMP WITH TIME ZONE NOT NULL,
    actual_delivery TIMESTAMP WITH TIME ZONE,
    invoice_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. SHIPMENT IMAGES
CREATE TABLE IF NOT EXISTS shipment_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    image_type VARCHAR(50) NOT NULL DEFAULT 'DECLARED' CHECK (image_type IN ('DECLARED', 'VERIFICATION', 'RECEIPT')),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    amount_paid NUMERIC(12, 2) NOT NULL,
    payment_type VARCHAR(50) NOT NULL DEFAULT 'INITIAL' CHECK (payment_type IN ('INITIAL', 'ADJUSTMENT', 'REFUND', 'MANUAL_BANK_TRANSFER')),
    provider VARCHAR(50) NOT NULL DEFAULT 'PAYSTACK' CHECK (provider IN ('PAYSTACK', 'BANK_TRANSFER', 'CARD')),
    transaction_reference VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS', 'PENDING', 'FAILED', 'REJECTED')),
    payer_email VARCHAR(255),
    payer_name VARCHAR(255),
    payer_bank VARCHAR(255),
    receipt_url TEXT,
    notes TEXT,
    proof_url TEXT,
    verified_by VARCHAR(255),
    verified_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    actor_id VARCHAR(255) NOT NULL,
    actor_name VARCHAR(255) NOT NULL,
    actor_role VARCHAR(50) NOT NULL DEFAULT 'SYSTEM' CHECK (actor_role IN ('CUSTOMER', 'ADMIN', 'SYSTEM')),
    action VARCHAR(255) NOT NULL,
    notes TEXT,
    metadata JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. STATUS MILESTONES (TRACKING LOGS)
CREATE TABLE IF NOT EXISTS tracking_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    location VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. SYSTEM SETTINGS TABLE
CREATE TABLE IF NOT EXISTS system_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    app_url VARCHAR(255) NOT NULL,
    support_email VARCHAR(255) NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    company_phone VARCHAR(50) NOT NULL,
    company_address TEXT,
    handling_fee_percentage NUMERIC(5,2) DEFAULT 5.00,
    express_speed_fee_percentage NUMERIC(5,2) DEFAULT 15.00,
    manual_payment_enabled BOOLEAN DEFAULT true,
    bank_name VARCHAR(255) DEFAULT 'Zenith Bank Plc',
    account_number VARCHAR(100) DEFAULT '1018492019',
    account_name VARCHAR(255) DEFAULT 'Finish Logistics Services Ltd',
    payment_instructions TEXT,
    sort_code VARCHAR(50) DEFAULT '057150013',
    swift_code VARCHAR(50) DEFAULT 'ZEIBNGLA',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Default System Settings
INSERT INTO system_settings (
    id, app_url, support_email, sender_email, company_name, company_phone, company_address,
    handling_fee_percentage, express_speed_fee_percentage, manual_payment_enabled,
    bank_name, account_number, account_name, payment_instructions, sort_code, swift_code
)
VALUES (
    'default',
    'https://finishlogistics.com',
    'support@finishlogistics.com',
    'Finish Logistics Updates <updates@finishlogistics.com>',
    'Finish Logistics Inc.',
    '+1 (800) 555-0199',
    'Headquarters & Global Cargo Operations Hub, 100 Logistics Way, Airport Cargo City',
    5.00,
    15.00,
    true,
    'Zenith Bank Plc',
    '1018492019',
    'Finish Logistics Services Ltd',
    'Please include your Tracking Number (AWB) in the transfer description or narration. Once transferred, submit your transaction reference or receipt below for immediate clearance.',
    '057150013',
    'ZEIBNGLA'
)
ON CONFLICT (id) DO UPDATE SET
    bank_name = COALESCE(EXCLUDED.bank_name, system_settings.bank_name),
    account_number = COALESCE(EXCLUDED.account_number, system_settings.account_number),
    account_name = COALESCE(EXCLUDED.account_name, system_settings.account_name),
    payment_instructions = COALESCE(EXCLUDED.payment_instructions, system_settings.payment_instructions);

-- 10. SHIPPING RATES TABLE (Dynamic Database-driven Pricing Per KG)
CREATE TABLE IF NOT EXISTS shipping_rates (
    id VARCHAR(100) PRIMARY KEY,
    country_name VARCHAR(100) UNIQUE NOT NULL,
    price_per_kg NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'NGN',
    flag_emoji VARCHAR(10) DEFAULT '🌍',
    delivery_time_days VARCHAR(50) DEFAULT '3-5 Business Days',
    region VARCHAR(100) DEFAULT 'International',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Official Finish Logistics Shipping Rates
INSERT INTO shipping_rates (id, country_name, price_per_kg, currency, flag_emoji, delivery_time_days, region, is_active)
VALUES
    ('usa', 'USA', 19000.00, 'NGN', '🇺🇸', '3-5 Business Days', 'North America', TRUE),
    ('canada', 'Canada', 19000.00, 'NGN', '🇨🇦', '3-5 Business Days', 'North America', TRUE),
    ('holland', 'Holland', 20000.00, 'NGN', '🇳🇱', '3-5 Business Days', 'Western Europe', TRUE),
    ('uk', 'UK', 10000.00, 'NGN', '🇬🇧', '2-4 Business Days', 'United Kingdom', TRUE),
    ('germany', 'Germany', 14000.00, 'NGN', '🇩🇪', '3-5 Business Days', 'Central Europe', TRUE),
    ('italy', 'Italy', 14000.00, 'NGN', '🇮🇹', '3-5 Business Days', 'Southern Europe', TRUE),
    ('belgium', 'Belgium', 14000.00, 'NGN', '🇧🇪', '3-5 Business Days', 'Western Europe', TRUE),
    ('netherland', 'Netherland', 16000.00, 'NGN', '🇳🇱', '3-5 Business Days', 'Western Europe', TRUE),
    ('france', 'France', 15000.00, 'NGN', '🇫🇷', '3-5 Business Days', 'Western Europe', TRUE),
    ('ireland', 'Ireland (Dublin)', 16700.00, 'NGN', '🇮🇪', '3-5 Business Days', 'Western Europe', TRUE),
    ('czech', 'Czech Rep', 16500.00, 'NGN', '🇨🇿', '4-6 Business Days', 'Central Europe', TRUE),
    ('denmark', 'Denmark', 17000.00, 'NGN', '🇩🇰', '3-5 Business Days', 'Northern Europe', TRUE),
    ('austria', 'Austria', 17000.00, 'NGN', '🇦🇹', '3-5 Business Days', 'Central Europe', TRUE),
    ('hungary', 'Hungary', 17000.00, 'NGN', '🇭🇺', '4-6 Business Days', 'Central Europe', TRUE),
    ('poland', 'Poland', 17000.00, 'NGN', '🇵🇱', '3-5 Business Days', 'Central Europe', TRUE),
    ('sweden', 'Sweden', 17000.00, 'NGN', '🇸🇪', '3-5 Business Days', 'Northern Europe', TRUE)
ON CONFLICT (id) DO UPDATE SET
    country_name = EXCLUDED.country_name,
    price_per_kg = EXCLUDED.price_per_kg,
    is_active = EXCLUDED.is_active,
    updated_at = CURRENT_TIMESTAMP;

-- INDEXES FOR HIGH-THROUGHPUT SEARCH & LOOKUPS
CREATE INDEX IF NOT EXISTS idx_shipments_tracking_number ON shipments(tracking_number);
CREATE INDEX IF NOT EXISTS idx_shipments_customer_id ON shipments(customer_id);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(shipment_status);
CREATE INDEX IF NOT EXISTS idx_shipments_payment_status ON shipments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_shipment_id ON payments(shipment_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_shipment_id ON audit_logs(shipment_id);
CREATE INDEX IF NOT EXISTS idx_tracking_logs_shipment_id ON tracking_logs(shipment_id);
CREATE INDEX IF NOT EXISTS idx_shipping_rates_country ON shipping_rates(country_name);
CREATE INDEX IF NOT EXISTS idx_shipping_rates_active ON shipping_rates(is_active);
