-- Run this SQL in your Supabase SQL Editor to enable officer search
-- by panchayat name, phone number, and panchayat filter.

CREATE OR REPLACE FUNCTION public.search_entrepreneurs(
  search_text text DEFAULT '',
  filter_panchayat text DEFAULT 'All'
)
RETURNS SETOF public.entrepreneurs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  trimmed_search text := btrim(COALESCE(search_text, ''));
  trimmed_panchayat text := btrim(COALESCE(filter_panchayat, 'All'));
  digits_only text := regexp_replace(trimmed_search, '\D', '', 'g');
  is_phone_query boolean :=
    trimmed_search <> ''
    AND trimmed_search ~ '^[+\d\s().-]+$'
    AND digits_only <> '';
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.officers
    WHERE id = auth.uid() AND can_login = true
  ) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF trimmed_search = '' AND (trimmed_panchayat = '' OR trimmed_panchayat = 'All') THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT e.*
  FROM public.entrepreneurs e
  WHERE
    (trimmed_panchayat = '' OR trimmed_panchayat = 'All' OR e.panchayat_name = trimmed_panchayat)
    AND (
      trimmed_search = ''
      OR (
        CASE
          WHEN is_phone_query THEN
            regexp_replace(COALESCE(e.personal_phone, ''), '\D', '', 'g') ILIKE '%' || digits_only || '%'
            OR regexp_replace(COALESCE(e.enterprise_phone, ''), '\D', '', 'g') ILIKE '%' || digits_only || '%'
          ELSE
            e.panchayat_name ILIKE '%' || trimmed_search || '%'
        END
      )
    )
  ORDER BY e.slno ASC NULLS LAST, e.id ASC;
END;
$$;

REVOKE ALL ON FUNCTION public.search_entrepreneurs(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_entrepreneurs(text, text) TO authenticated;
