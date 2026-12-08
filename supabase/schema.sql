


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email)
    VALUES (
        NEW.id,
        COALESCE(
            NEW.raw_user_meta_data ->> 'full_name',
            NEW.raw_user_meta_data ->> 'name'
        ),
        NEW.email
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."prevent_role_change"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF OLD.role IS DISTINCT FROM NEW.role
       AND auth.uid() IS NOT NULL THEN
        RAISE EXCEPTION 'Users cannot change their own role.';
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."prevent_role_change"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rls_auto_enable"() RETURNS "event_trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
  tbl name;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        SELECT c.relname INTO tbl FROM pg_catalog.pg_class c WHERE c.oid = cmd.objid;
        EXECUTE format('alter table if exists %I.%I enable row level security', cmd.schema_name, tbl);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


ALTER FUNCTION "public"."rls_auto_enable"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."set_updated_at"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."alert_recipients" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "alert_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "delivery_status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "alert_recipients_delivery_status_check" CHECK (("delivery_status" = ANY (ARRAY['pending'::"text", 'sent'::"text", 'delivered'::"text", 'failed'::"text", 'read'::"text"])))
);


ALTER TABLE "public"."alert_recipients" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."alerts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "incident_id" "uuid",
    "detection_id" "uuid",
    "risk_assessment_id" "uuid",
    "camera_id" "uuid",
    "created_by" "uuid",
    "acknowledged_by" "uuid",
    "title" "text" NOT NULL,
    "message" "text" NOT NULL,
    "alert_type" "text" DEFAULT 'safety'::"text" NOT NULL,
    "audience" "text" DEFAULT 'internal'::"text" NOT NULL,
    "risk_level" "text" DEFAULT 'medium'::"text" NOT NULL,
    "status" "text" DEFAULT 'new'::"text" NOT NULL,
    "published_at" timestamp with time zone,
    "expires_at" timestamp with time zone,
    "acknowledged_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "alerts_audience_check" CHECK (("audience" = ANY (ARRAY['internal'::"text", 'public'::"text", 'both'::"text"]))),
    CONSTRAINT "alerts_risk_level_check" CHECK (("risk_level" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text", 'critical'::"text"]))),
    CONSTRAINT "alerts_status_check" CHECK (("status" = ANY (ARRAY['new'::"text", 'acknowledged'::"text", 'resolved'::"text", 'cancelled'::"text"])))
);


ALTER TABLE "public"."alerts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."assistance_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "assigned_to" "uuid",
    "assistance_type" "text" NOT NULL,
    "description" "text",
    "urgency" "text" DEFAULT 'normal'::"text" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "latitude" numeric(10,7),
    "longitude" numeric(10,7),
    "address" "text",
    "resolution_notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "assistance_requests_latitude_check" CHECK ((("latitude" >= ('-90'::integer)::numeric) AND ("latitude" <= (90)::numeric))),
    CONSTRAINT "assistance_requests_longitude_check" CHECK ((("longitude" >= ('-180'::integer)::numeric) AND ("longitude" <= (180)::numeric))),
    CONSTRAINT "assistance_requests_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'accepted'::"text", 'assigned'::"text", 'in_progress'::"text", 'completed'::"text", 'cancelled'::"text"]))),
    CONSTRAINT "assistance_requests_urgency_check" CHECK (("urgency" = ANY (ARRAY['low'::"text", 'normal'::"text", 'high'::"text", 'critical'::"text"])))
);


ALTER TABLE "public"."assistance_requests" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."audit_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "actor_id" "uuid",
    "action" "text" NOT NULL,
    "entity_type" "text" NOT NULL,
    "entity_id" "uuid",
    "old_values" "jsonb",
    "new_values" "jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."audit_logs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."camera_zones" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "camera_id" "uuid" NOT NULL,
    "location_id" "uuid" NOT NULL,
    "zone_name" "text" NOT NULL,
    "description" "text",
    "zone_config" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "risk_category" "text",
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."camera_zones" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cameras" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "location_id" "uuid" NOT NULL,
    "camera_name" "text" NOT NULL,
    "building" "text",
    "stream_url" "text",
    "status" "text" DEFAULT 'offline'::"text" NOT NULL,
    "last_active_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "cameras_status_check" CHECK (("status" = ANY (ARRAY['online'::"text", 'offline'::"text", 'maintenance'::"text"])))
);


ALTER TABLE "public"."cameras" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."detection_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "camera_id" "uuid" NOT NULL,
    "location_id" "uuid" NOT NULL,
    "zone_id" "uuid",
    "incident_id" "uuid",
    "frame_id" "text" NOT NULL,
    "event_type" "text" NOT NULL,
    "confidence_score" numeric(5,4),
    "object_count" integer DEFAULT 0 NOT NULL,
    "bounding_boxes" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "frame_storage_path" "text",
    "model_version" "text",
    "processing_status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "captured_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "detection_events_bounding_boxes_check" CHECK (("jsonb_typeof"("bounding_boxes") = 'array'::"text")),
    CONSTRAINT "detection_events_confidence_score_check" CHECK ((("confidence_score" >= (0)::numeric) AND ("confidence_score" <= (1)::numeric))),
    CONSTRAINT "detection_events_event_type_check" CHECK (("event_type" = ANY (ARRAY['person_detected'::"text", 'crowd_congestion'::"text", 'stampede_risk'::"text", 'fire_detected'::"text", 'smoke_detected'::"text", 'unusual_activity'::"text"]))),
    CONSTRAINT "detection_events_object_count_check" CHECK (("object_count" >= 0)),
    CONSTRAINT "detection_events_processing_status_check" CHECK (("processing_status" = ANY (ARRAY['pending'::"text", 'processed'::"text", 'failed'::"text"])))
);


ALTER TABLE "public"."detection_events" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."incident_media" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "incident_id" "uuid" NOT NULL,
    "uploaded_by" "uuid",
    "file_path" "text" NOT NULL,
    "media_type" "text" NOT NULL,
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "incident_media_media_type_check" CHECK (("media_type" = ANY (ARRAY['image'::"text", 'video'::"text", 'document'::"text"])))
);


ALTER TABLE "public"."incident_media" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."incident_summaries" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "incident_id" "uuid" NOT NULL,
    "summary" "text" NOT NULL,
    "model_name" "text" DEFAULT 'Groq'::"text",
    "review_status" "text" DEFAULT 'pending_review'::"text" NOT NULL,
    "reviewed_by" "uuid",
    "generated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "reviewed_at" timestamp with time zone,
    CONSTRAINT "incident_summaries_review_status_check" CHECK (("review_status" = ANY (ARRAY['pending_review'::"text", 'approved'::"text", 'rejected'::"text"])))
);


ALTER TABLE "public"."incident_summaries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."incidents" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "location_id" "uuid",
    "assigned_to" "uuid",
    "title" "text" NOT NULL,
    "description" "text" NOT NULL,
    "incident_type" "text" NOT NULL,
    "severity" "text" DEFAULT 'medium'::"text" NOT NULL,
    "source" "text" DEFAULT 'citizen'::"text" NOT NULL,
    "status" "text" DEFAULT 'reported'::"text" NOT NULL,
    "address" "text",
    "latitude" numeric(10,7),
    "longitude" numeric(10,7),
    "resolution_notes" "text",
    "resolved_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "incidents_latitude_check" CHECK ((("latitude" >= ('-90'::integer)::numeric) AND ("latitude" <= (90)::numeric))),
    CONSTRAINT "incidents_longitude_check" CHECK ((("longitude" >= ('-180'::integer)::numeric) AND ("longitude" <= (180)::numeric))),
    CONSTRAINT "incidents_severity_check" CHECK (("severity" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text", 'critical'::"text"]))),
    CONSTRAINT "incidents_source_check" CHECK (("source" = ANY (ARRAY['citizen'::"text", 'ai'::"text", 'manual'::"text"]))),
    CONSTRAINT "incidents_status_check" CHECK (("status" = ANY (ARRAY['detected'::"text", 'reported'::"text", 'under_review'::"text", 'confirmed'::"text", 'assigned'::"text", 'in_progress'::"text", 'resolved'::"text", 'closed'::"text", 'false_positive'::"text"])))
);


ALTER TABLE "public"."incidents" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."locations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "address" "text",
    "location_type" "text",
    "latitude" numeric(10,7),
    "longitude" numeric(10,7),
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "locations_latitude_check" CHECK ((("latitude" >= ('-90'::integer)::numeric) AND ("latitude" <= (90)::numeric))),
    CONSTRAINT "locations_longitude_check" CHECK ((("longitude" >= ('-180'::integer)::numeric) AND ("longitude" <= (180)::numeric)))
);


ALTER TABLE "public"."locations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "full_name" "text",
    "email" "text",
    "phone" "text",
    "role" "text" DEFAULT 'citizen'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "profiles_role_check" CHECK (("role" = ANY (ARRAY['citizen'::"text", 'admin'::"text", 'operator'::"text", 'responder'::"text"])))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."risk_assessments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "detection_id" "uuid",
    "incident_id" "uuid",
    "camera_id" "uuid",
    "location_id" "uuid",
    "risk_level" "text" NOT NULL,
    "risk_score" numeric(5,2) NOT NULL,
    "risk_reason" "text" NOT NULL,
    "recommended_action" "text",
    "review_status" "text" DEFAULT 'pending_review'::"text" NOT NULL,
    "reviewed_by" "uuid",
    "reviewed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "risk_assessments_review_status_check" CHECK (("review_status" = ANY (ARRAY['pending_review'::"text", 'verified'::"text", 'dismissed'::"text", 'resolved'::"text"]))),
    CONSTRAINT "risk_assessments_risk_level_check" CHECK (("risk_level" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text", 'critical'::"text"]))),
    CONSTRAINT "risk_assessments_risk_score_check" CHECK ((("risk_score" >= (0)::numeric) AND ("risk_score" <= (100)::numeric)))
);


ALTER TABLE "public"."risk_assessments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."safer_routes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_by" "uuid",
    "origin_name" "text" NOT NULL,
    "destination_name" "text" NOT NULL,
    "origin_latitude" numeric(10,7) NOT NULL,
    "origin_longitude" numeric(10,7) NOT NULL,
    "destination_latitude" numeric(10,7) NOT NULL,
    "destination_longitude" numeric(10,7) NOT NULL,
    "route_geometry" "jsonb",
    "safety_score" numeric(5,2),
    "distance_km" numeric(10,2),
    "estimated_duration" integer,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "safer_routes_destination_latitude_check" CHECK ((("destination_latitude" >= ('-90'::integer)::numeric) AND ("destination_latitude" <= (90)::numeric))),
    CONSTRAINT "safer_routes_destination_longitude_check" CHECK ((("destination_longitude" >= ('-180'::integer)::numeric) AND ("destination_longitude" <= (180)::numeric))),
    CONSTRAINT "safer_routes_distance_km_check" CHECK (("distance_km" >= (0)::numeric)),
    CONSTRAINT "safer_routes_estimated_duration_check" CHECK (("estimated_duration" >= 0)),
    CONSTRAINT "safer_routes_origin_latitude_check" CHECK ((("origin_latitude" >= ('-90'::integer)::numeric) AND ("origin_latitude" <= (90)::numeric))),
    CONSTRAINT "safer_routes_origin_longitude_check" CHECK ((("origin_longitude" >= ('-180'::integer)::numeric) AND ("origin_longitude" <= (180)::numeric))),
    CONSTRAINT "safer_routes_safety_score_check" CHECK ((("safety_score" >= (0)::numeric) AND ("safety_score" <= (100)::numeric)))
);


ALTER TABLE "public"."safer_routes" OWNER TO "postgres";


ALTER TABLE ONLY "public"."alert_recipients"
    ADD CONSTRAINT "alert_recipients_alert_id_user_id_key" UNIQUE ("alert_id", "user_id");



ALTER TABLE ONLY "public"."alert_recipients"
    ADD CONSTRAINT "alert_recipients_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."alerts"
    ADD CONSTRAINT "alerts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."assistance_requests"
    ADD CONSTRAINT "assistance_requests_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."audit_logs"
    ADD CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."camera_zones"
    ADD CONSTRAINT "camera_zones_camera_id_zone_name_key" UNIQUE ("camera_id", "zone_name");



ALTER TABLE ONLY "public"."camera_zones"
    ADD CONSTRAINT "camera_zones_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cameras"
    ADD CONSTRAINT "cameras_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."detection_events"
    ADD CONSTRAINT "detection_events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."incident_summaries"
    ADD CONSTRAINT "incident_summaries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."locations"
    ADD CONSTRAINT "locations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."risk_assessments"
    ADD CONSTRAINT "risk_assessments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."safer_routes"
    ADD CONSTRAINT "safer_routes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."detection_events"
    ADD CONSTRAINT "unique_camera_frame_event" UNIQUE ("camera_id", "frame_id", "event_type");



CREATE INDEX "idx_alerts_audience_published" ON "public"."alerts" USING "btree" ("audience", "published_at");



CREATE INDEX "idx_alerts_created" ON "public"."alerts" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_alerts_incident" ON "public"."alerts" USING "btree" ("incident_id");



CREATE INDEX "idx_alerts_status" ON "public"."alerts" USING "btree" ("status");



CREATE INDEX "idx_assistance_assigned" ON "public"."assistance_requests" USING "btree" ("assigned_to");



CREATE INDEX "idx_assistance_status" ON "public"."assistance_requests" USING "btree" ("status");



CREATE INDEX "idx_assistance_user" ON "public"."assistance_requests" USING "btree" ("user_id");



CREATE INDEX "idx_audit_actor" ON "public"."audit_logs" USING "btree" ("actor_id");



CREATE INDEX "idx_audit_created" ON "public"."audit_logs" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_camera_zones_camera" ON "public"."camera_zones" USING "btree" ("camera_id");



CREATE INDEX "idx_cameras_location" ON "public"."cameras" USING "btree" ("location_id");



CREATE INDEX "idx_cameras_status" ON "public"."cameras" USING "btree" ("status");



CREATE INDEX "idx_detection_events_camera" ON "public"."detection_events" USING "btree" ("camera_id");



CREATE INDEX "idx_detection_events_captured_at" ON "public"."detection_events" USING "btree" ("captured_at" DESC);



CREATE INDEX "idx_detection_events_event_type" ON "public"."detection_events" USING "btree" ("event_type");



CREATE INDEX "idx_detection_events_location" ON "public"."detection_events" USING "btree" ("location_id");



CREATE INDEX "idx_detection_events_processing" ON "public"."detection_events" USING "btree" ("processing_status");



CREATE INDEX "idx_incident_media_incident" ON "public"."incident_media" USING "btree" ("incident_id");



CREATE INDEX "idx_incidents_assigned" ON "public"."incidents" USING "btree" ("assigned_to");



CREATE INDEX "idx_incidents_created" ON "public"."incidents" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_incidents_severity" ON "public"."incidents" USING "btree" ("severity");



CREATE INDEX "idx_incidents_status" ON "public"."incidents" USING "btree" ("status");



CREATE INDEX "idx_incidents_user" ON "public"."incidents" USING "btree" ("user_id");



CREATE INDEX "idx_recipients_alert" ON "public"."alert_recipients" USING "btree" ("alert_id");



CREATE INDEX "idx_recipients_user" ON "public"."alert_recipients" USING "btree" ("user_id");



CREATE INDEX "idx_risk_assessments_detection" ON "public"."risk_assessments" USING "btree" ("detection_id");



CREATE INDEX "idx_risk_assessments_incident" ON "public"."risk_assessments" USING "btree" ("incident_id");



CREATE INDEX "idx_risk_assessments_level" ON "public"."risk_assessments" USING "btree" ("risk_level");



CREATE INDEX "idx_risk_assessments_review" ON "public"."risk_assessments" USING "btree" ("review_status");



CREATE INDEX "idx_safer_routes_created" ON "public"."safer_routes" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_summaries_incident" ON "public"."incident_summaries" USING "btree" ("incident_id");



CREATE INDEX "idx_summaries_review" ON "public"."incident_summaries" USING "btree" ("review_status");



CREATE OR REPLACE TRIGGER "alerts_updated_at" BEFORE UPDATE ON "public"."alerts" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "assistance_updated_at" BEFORE UPDATE ON "public"."assistance_requests" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "camera_zones_updated_at" BEFORE UPDATE ON "public"."camera_zones" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "cameras_updated_at" BEFORE UPDATE ON "public"."cameras" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "detection_events_updated_at" BEFORE UPDATE ON "public"."detection_events" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "incidents_updated_at" BEFORE UPDATE ON "public"."incidents" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "locations_updated_at" BEFORE UPDATE ON "public"."locations" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "profiles_updated_at" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "protect_profile_role" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."prevent_role_change"();



CREATE OR REPLACE TRIGGER "safer_routes_updated_at" BEFORE UPDATE ON "public"."safer_routes" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



ALTER TABLE ONLY "public"."alert_recipients"
    ADD CONSTRAINT "alert_recipients_alert_id_fkey" FOREIGN KEY ("alert_id") REFERENCES "public"."alerts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."alert_recipients"
    ADD CONSTRAINT "alert_recipients_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."alerts"
    ADD CONSTRAINT "alerts_acknowledged_by_fkey" FOREIGN KEY ("acknowledged_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."alerts"
    ADD CONSTRAINT "alerts_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "public"."cameras"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."alerts"
    ADD CONSTRAINT "alerts_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."alerts"
    ADD CONSTRAINT "alerts_detection_id_fkey" FOREIGN KEY ("detection_id") REFERENCES "public"."detection_events"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."alerts"
    ADD CONSTRAINT "alerts_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."alerts"
    ADD CONSTRAINT "alerts_risk_assessment_id_fkey" FOREIGN KEY ("risk_assessment_id") REFERENCES "public"."risk_assessments"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."assistance_requests"
    ADD CONSTRAINT "assistance_requests_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."assistance_requests"
    ADD CONSTRAINT "assistance_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."audit_logs"
    ADD CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."camera_zones"
    ADD CONSTRAINT "camera_zones_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "public"."cameras"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."camera_zones"
    ADD CONSTRAINT "camera_zones_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."cameras"
    ADD CONSTRAINT "cameras_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."detection_events"
    ADD CONSTRAINT "detection_events_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "public"."cameras"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."detection_events"
    ADD CONSTRAINT "detection_events_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."detection_events"
    ADD CONSTRAINT "detection_events_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "public"."camera_zones"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_media"
    ADD CONSTRAINT "incident_media_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."incident_summaries"
    ADD CONSTRAINT "incident_summaries_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."incident_summaries"
    ADD CONSTRAINT "incident_summaries_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."incidents"
    ADD CONSTRAINT "incidents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."risk_assessments"
    ADD CONSTRAINT "risk_assessments_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "public"."cameras"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."risk_assessments"
    ADD CONSTRAINT "risk_assessments_detection_id_fkey" FOREIGN KEY ("detection_id") REFERENCES "public"."detection_events"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."risk_assessments"
    ADD CONSTRAINT "risk_assessments_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."risk_assessments"
    ADD CONSTRAINT "risk_assessments_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."risk_assessments"
    ADD CONSTRAINT "risk_assessments_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."safer_routes"
    ADD CONSTRAINT "safer_routes_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



CREATE POLICY "Admins can delete locations" ON "public"."locations" FOR DELETE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("profiles"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can insert locations" ON "public"."locations" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("profiles"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can manage safer routes" ON "public"."safer_routes" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("p"."role" = 'admin'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can update incidents" ON "public"."incidents" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("p"."role" = 'admin'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can update locations" ON "public"."locations" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("profiles"."role" = 'admin'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("profiles"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view all alerts" ON "public"."alerts" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view all assistance requests" ON "public"."assistance_requests" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view all incidents" ON "public"."incidents" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view audit logs" ON "public"."audit_logs" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view camera zones" ON "public"."camera_zones" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("profiles"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view cameras" ON "public"."cameras" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("profiles"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view detection events" ON "public"."detection_events" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("profiles"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view incident summaries" ON "public"."incident_summaries" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Admins can view risk assessments" ON "public"."risk_assessments" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = ( SELECT "auth"."uid"() AS "uid")) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Anyone can view published public alerts" ON "public"."alerts" FOR SELECT TO "anon" USING ((("audience" = ANY (ARRAY['public'::"text", 'both'::"text"])) AND ("published_at" IS NOT NULL) AND ("published_at" <= "now"()) AND (("expires_at" IS NULL) OR ("expires_at" > "now"()))));



CREATE POLICY "Authenticated users can view locations" ON "public"."locations" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Authenticated users can view safer routes" ON "public"."safer_routes" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Citizens can submit assistance requests" ON "public"."assistance_requests" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "Citizens can submit incidents" ON "public"."incidents" FOR INSERT TO "authenticated" WITH CHECK ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("source" = 'citizen'::"text") AND ("status" = 'reported'::"text")));



CREATE POLICY "Citizens can view approved own summaries" ON "public"."incident_summaries" FOR SELECT TO "authenticated" USING ((("review_status" = 'approved'::"text") AND (EXISTS ( SELECT 1
   FROM "public"."incidents" "i"
  WHERE (("i"."id" = "incident_summaries"."incident_id") AND ("i"."user_id" = "auth"."uid"()))))));



CREATE POLICY "Citizens can view own assistance requests" ON "public"."assistance_requests" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Citizens can view own incidents" ON "public"."incidents" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Staff can view assigned assistance requests" ON "public"."assistance_requests" FOR SELECT TO "authenticated" USING ((("assigned_to" = "auth"."uid"()) AND (EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = ANY (ARRAY['operator'::"text", 'responder'::"text"])))))));



CREATE POLICY "Staff can view assigned incidents" ON "public"."incidents" FOR SELECT TO "authenticated" USING ((("assigned_to" = "auth"."uid"()) AND (EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = ANY (ARRAY['operator'::"text", 'responder'::"text"])))))));



CREATE POLICY "Users can attach media to own incidents" ON "public"."incident_media" FOR INSERT TO "authenticated" WITH CHECK ((("uploaded_by" = ( SELECT "auth"."uid"() AS "uid")) AND (EXISTS ( SELECT 1
   FROM "public"."incidents" "i"
  WHERE (("i"."id" = "incident_media"."incident_id") AND ("i"."user_id" = ( SELECT "auth"."uid"() AS "uid")))))));



CREATE POLICY "Users can update their own profile" ON "public"."profiles" FOR UPDATE TO "authenticated" USING (("id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "Users can view authorized incident media" ON "public"."incident_media" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."incidents" "i"
  WHERE (("i"."id" = "incident_media"."incident_id") AND (("i"."user_id" = "auth"."uid"()) OR (EXISTS ( SELECT 1
           FROM "public"."profiles" "p"
          WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = 'admin'::"text")))) OR (("i"."assigned_to" = "auth"."uid"()) AND (EXISTS ( SELECT 1
           FROM "public"."profiles" "p"
          WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = ANY (ARRAY['operator'::"text", 'responder'::"text"])))))))))));



CREATE POLICY "Users can view own alert recipients" ON "public"."alert_recipients" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "Users can view published public alerts" ON "public"."alerts" FOR SELECT TO "authenticated" USING ((("audience" = ANY (ARRAY['public'::"text", 'both'::"text"])) AND ("published_at" IS NOT NULL) AND ("published_at" <= "now"()) AND (("expires_at" IS NULL) OR ("expires_at" > "now"()))));



CREATE POLICY "Users can view their own profile" ON "public"."profiles" FOR SELECT TO "authenticated" USING (("id" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."alert_recipients" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."alerts" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."assistance_requests" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."audit_logs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."camera_zones" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."cameras" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."detection_events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."incident_media" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."incident_summaries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."incidents" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."locations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."risk_assessments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."safer_routes" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT SELECT ON TABLE "public"."alert_recipients" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."alert_recipients" TO "service_role";



GRANT SELECT ON TABLE "public"."alerts" TO "anon";
GRANT SELECT ON TABLE "public"."alerts" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."alerts" TO "service_role";



GRANT SELECT,INSERT ON TABLE "public"."assistance_requests" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."assistance_requests" TO "service_role";



GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."audit_logs" TO "service_role";
GRANT SELECT ON TABLE "public"."audit_logs" TO "authenticated";



GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."camera_zones" TO "service_role";
GRANT SELECT ON TABLE "public"."camera_zones" TO "authenticated";



GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."cameras" TO "service_role";
GRANT SELECT ON TABLE "public"."cameras" TO "authenticated";



GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."detection_events" TO "service_role";
GRANT SELECT ON TABLE "public"."detection_events" TO "authenticated";



GRANT SELECT,INSERT ON TABLE "public"."incident_media" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."incident_media" TO "service_role";



GRANT SELECT ON TABLE "public"."incident_summaries" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."incident_summaries" TO "service_role";



GRANT SELECT,INSERT,UPDATE ON TABLE "public"."incidents" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."incidents" TO "service_role";



GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."locations" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."locations" TO "service_role";



GRANT SELECT ON TABLE "public"."profiles" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."profiles" TO "service_role";



GRANT UPDATE("full_name") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("phone") ON TABLE "public"."profiles" TO "authenticated";



GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."risk_assessments" TO "service_role";
GRANT SELECT ON TABLE "public"."risk_assessments" TO "authenticated";



GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."safer_routes" TO "authenticated";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."safer_routes" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO "service_role";







