# Deployment Guide - MedExchange

## Production Deployment Checklist

### Phase 1: Pre-Deployment

- [ ] All code committed to main branch
- [ ] Environment variables configured
- [ ] Database backup created
- [ ] Security audit completed
- [ ] Load testing passed
- [ ] User acceptance testing completed

### Phase 2: Environment Setup

#### Create Production Supabase Project

1. Go to Supabase dashboard
2. Create new "Production" project
3. Keep credentials secure:
   ```
   PROJECT_URL=
   API_KEY=
   SERVICE_ROLE_KEY=
   ```

#### Run Schema Migration

```bash
# SSH into Supabase database or use SQL Editor
psql postgresql://[user]:[password]@[host]:[port]/[db]

# Run schema.sql
\i backend/sql/schema.sql

# Run test data (optional, for initial setup)
\i backend/sql/test_data.sql
```

### Phase 3: Edge Functions Deployment

```bash
# Set project to production
supabase projects list
supabase projects set production

# Deploy functions
supabase functions deploy delete-user --project-id YOUR_PROJECT_ID
supabase functions deploy approve-referral --project-id YOUR_PROJECT_ID

# Verify deployment
supabase functions list --project-id YOUR_PROJECT_ID
```

### Phase 4: Frontend Deployment

#### Option A: Vercel (Recommended for React/Vite)

1. **Push code to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import GitHub repository
   - Select `frontend` directory as root

3. **Set Environment Variables**
   ```
   VITE_SUPABASE_URL = your-production-url
   VITE_SUPABASE_ANON_KEY = your-production-anon-key
   ```

4. **Deploy**
   - Click Deploy
   - Verify build succeeds

#### Option B: Netlify

1. **Build the application**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy**
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop `dist` folder
   - Set environment variables

3. **Configure Custom Domain**
   - Add domain in Netlify settings
   - Update DNS records

#### Option C: Self-Hosted (AWS/GCP/DigitalOcean)

1. **Build**
   ```bash
   cd frontend
   npm run build
   ```

2. **Upload to server**
   ```bash
   scp -r dist/ user@server:/var/www/medexchange/
   ```

3. **Configure web server (nginx)**
   ```nginx
   server {
       listen 443 ssl http2;
       server_name medexchange.com;

       ssl_certificate /path/to/cert;
       ssl_certificate_key /path/to/key;

       root /var/www/medexchange;
       
       location / {
           try_files $uri $uri/ /index.html;
       }

       location /functions {
           proxy_pass https://your-supabase-url/functions;
       }
   }
   ```

4. **Enable SSL**
   ```bash
   certbot certonly --nginx -d medexchange.com
   ```

### Phase 5: Database Security

#### Enable SSL Connections

```bash
# In Supabase Dashboard → Project Settings → Database
# Enable "SSL" connections only
```

#### Create Database User

```sql
-- Create read-only user
CREATE USER readonly_user WITH PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE postgres TO readonly_user;
GRANT USAGE ON SCHEMA public TO readonly_user;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_user;

-- Create service user for API
CREATE USER service_user WITH PASSWORD 'secure_password';
GRANT USAGE ON SCHEMA public TO service_user;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_user;
```

#### Backup Strategy

```bash
# Daily backup
pg_dump postgresql://[user]:[password]@host/db > backup_$(date +%Y%m%d).sql

# Upload to S3
aws s3 cp backup_*.sql s3://medexchange-backups/
```

### Phase 6: Monitoring & Alerts

#### Setup Monitoring

```bash
# Enable Supabase monitoring
# Dashboard → Database → Monitoring

# Set up alerts for:
# - Database CPU usage > 80%
# - Database connections > 50
# - API errors > 1%
```

#### Application Monitoring

```javascript
// Add error tracking (Sentry example)
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: "production",
  tracesSampleRate: 0.1
})
```

#### Logging

```bash
# View Supabase logs
supabase logs --project-id YOUR_PROJECT_ID

# View Edge Function logs
supabase functions logs --project-id YOUR_PROJECT_ID
```

### Phase 7: Performance Optimization

#### Frontend Optimization

```bash
# Analyze bundle size
npm run build
# Check dist size

# Optimize
npm install --save-dev @vitejs/plugin-compress
```

#### Database Optimization

```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT * FROM referrals WHERE status = 'pending';

-- Create materialized views for complex queries
CREATE MATERIALIZED VIEW hospital_stats AS
SELECT 
  hospital_id,
  COUNT(DISTINCT user_id) as user_count,
  COUNT(DISTINCT patient_id) as patient_count
FROM ...
```

### Phase 8: Security Hardening

#### CORS Configuration

```javascript
// In Supabase → Project Settings → API
// Add allowed origins:
// - https://medexchange.com
// - https://*.medexchange.com
```

#### Rate Limiting

```sql
-- Create rate limiting table
CREATE TABLE api_rate_limits (
  user_id UUID,
  endpoint TEXT,
  request_time TIMESTAMP,
  PRIMARY KEY (user_id, endpoint, request_time)
);

-- Create function to check rate limits
CREATE OR REPLACE FUNCTION check_rate_limit(
  p_user_id UUID,
  p_endpoint TEXT
) RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT COUNT(*) 
    FROM api_rate_limits
    WHERE user_id = p_user_id
    AND endpoint = p_endpoint
    AND request_time > NOW() - INTERVAL '1 minute'
  ) < 100;
END;
$$ LANGUAGE plpgsql;
```

#### Headers Security

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
```

### Phase 9: Compliance

#### HIPAA Compliance
- [ ] Encryption in transit (HTTPS)
- [ ] Encryption at rest (database)
- [ ] Access logging (audit_logs)
- [ ] User authentication (Supabase Auth)
- [ ] Regular backups

#### GDPR Compliance
- [ ] Data processing agreements
- [ ] Right to be forgotten implementation
- [ ] Consent management
- [ ] Privacy policy updated
- [ ] Data breach notification process

### Phase 10: Post-Deployment Verification

```bash
# Health check
curl https://medexchange.com/api/health

# Test authentication
curl -X POST https://your-project.supabase.co/auth/v1/token \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password"
  }'

# Test database connection
curl https://your-project.supabase.co/rest/v1/hospitals \
  -H "apikey: your-anon-key"

# Test edge function
curl -X POST https://your-project.supabase.co/functions/v1/approve-referral \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d '{"referralId":"...", "patientId":"..."}'
```

### Phase 11: Rollback Plan

If deployment fails:

```bash
# 1. Revert frontend
vercel rollback

# 2. Revert Edge Functions
supabase functions deploy delete-user --project-id OLD_VERSION
supabase functions deploy approve-referral --project-id OLD_VERSION

# 3. Restore database from backup
pg_restore postgresql://host/db < backup_YYYYMMDD.sql

# 4. Clear cache/CDN
# Dashboard → Cache → Purge All

# 5. Notify users
# Post status update on status page
```

## Performance Targets

- Page load time: < 3 seconds
- API response time: < 500ms
- Database query time: < 100ms
- 99.9% uptime
- Zero data loss

## Cost Optimization

### Supabase
- Use auto-scaling if available
- Archive old referrals
- Optimize database queries
- Monitor compute usage

### Infrastructure
- Use edge functions (cheaper than servers)
- CDN for static assets
- Reserved instances for baseline load
- Spot instances for spikes

---

## Post-Deployment Monitoring

### Weekly
- [ ] Check error rates
- [ ] Review slow queries
- [ ] Monitor storage usage
- [ ] Check backup integrity

### Monthly
- [ ] Security audit
- [ ] Performance analysis
- [ ] User feedback review
- [ ] Cost analysis

### Quarterly
- [ ] Full system audit
- [ ] Disaster recovery test
- [ ] Security patch updates
- [ ] Capacity planning

---

**Last Updated**: March 2026
