INSERT INTO users (id, email, password_hash, name)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'test@runwise.local',
  'dummy_hash_not_used_yet',
  'Test User'
)
ON CONFLICT (id) DO NOTHING;