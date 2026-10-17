-- Public competitions opened after V13 could retain a null publication timestamp,
-- making them look public in the organization workspace while the public API hid them.
UPDATE competitions
SET published_at = updated_at
WHERE visibility = 'PUBLIC'
  AND status <> 'DRAFT'
  AND published_at IS NULL;
