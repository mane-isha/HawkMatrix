# HawkMatrix - Supabase Storage Documentation

## Storage Buckets

The project currently has three storage buckets:

| Bucket Name | Public Access |
|---|---|
| ai-snapshots | Private |
| development | Private |
| incident-evidence | Private |

All buckets have public access disabled.

## Storage Policies

The following policies were verified for `storage.objects`:

### incident-evidence

1. Authenticated users can upload files.
   - Operation: INSERT
   - Restriction: First folder name must match the authenticated user's UUID.

2. Authenticated users can view their own uploaded files.
   - Operation: SELECT
   - Restriction: First folder name must match the authenticated user's UUID.

### Other Buckets

No storage policies were present in the policy query results for:
- ai-snapshots
- development

## Important Notes

- All buckets are private.
- Incident evidence is organized by user-specific folders.
- Additional access policies may be required as backend and AI integrations develop.