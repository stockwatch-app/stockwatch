-- Stockwatch: the owner's target food cost (Decisions, Menu & prices, Smart price fix).
-- Stored with the owner's other settings, so the same rules apply: only the location's owner can read
-- or change it. Until this is run, the app keeps the target on the owner's device and uses 30%.
-- Safe to run more than once.

alter table public.alert_settings
  add column if not exists target_food_cost numeric
  check (target_food_cost is null or (target_food_cost >= 5 and target_food_cost <= 80));
