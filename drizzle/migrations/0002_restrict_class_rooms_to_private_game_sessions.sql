DROP POLICY IF EXISTS "Anyone can read class rooms" ON public.class_rooms;
REVOKE SELECT ON TABLE public.class_rooms FROM anon, authenticated;
GRANT SELECT ON TABLE public.class_rooms TO service_role;
COMMENT ON TABLE public.class_rooms IS 'Private classroom metadata. Access only through server-side game session handlers that validate the guest capability and scope reads to a joined room or an exact join code.';