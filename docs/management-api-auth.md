# WSO2 MI Management API Authentication Troubleshooting Guide

## Symptoms
- Getting 401 Unauthorized when calling Management API
- Getting 403 Forbidden after successful login
- Login worked previously but stopped working recently

## Quick Diagnostics

### 1. Test Basic Connectivity
```bash
# Test if server is reachable
curl -k -u admin:admin https://localhost:9443/management/service/health

# Test with verbose output
curl -v -k -u admin:admin https://localhost:9443/management/service/health 2>&1
```

### 2. Check Server Status
```bash
# Check if MI is running
ps aux | grep wso2

# Check ports listening
netstat -tlnp | grep -E '9443|9164'

# Check heap memory
jps -l
```

### 3. Check Logs for Auth Errors
```bash
# Tail auth errors
tail -f wso2mi-repo/logs/wso2-loader.log | grep -i auth

# Search for recent auth failures
grep -i "authentication\|401\|unauthorized" wso2mi-repo/logs/audit.log | tail -50

# Check for JWT/ SAML token issues
grep -iE "token|jwt|saml|oauth" wso2mi-repo/logs/wso2-loader.log | tail -30
```

## Common Causes (Worked Before - Stopped Recently)

### Cause 1: User Store Changes
Check if the user was modified or deleted in the user store:
- Check `deployment.toml` for user store configuration
- Check `user-mgt.xml` for JDBC user store settings
- Verify user exists: `select * from UM_USER where UM_USER_NAME='admin';`

### Cause 2: Certificate Expiry
WSO2 uses certificates for HTTPS. If using internal CA:
```bash
# Check certificate expiry
openssl s_client -connect localhost:9443 -showcerts 2>/dev/null | openssl x509 -noout -dates
```

### Cause 3: Secure Vault Issues
If passwords are encrypted in configuration:
```bash
# Check for secure vault errors
grep -i "secure vault\|cipher" wso2mi-repo/logs/wso2-loader.log | tail -20
```

### Cause 4: Version Update
If MI was updated recently, check for:
- Breaking changes in authentication
- Migration required for user store
- New configuration needed

### Cause 5: JWT Token Configuration
Check `deployment.toml` for:
```toml
[oauth]
enable = true
issuer = "WSO2 Carbon Identity"
```

## Code References

- Management API implementation: `components/org.wso2.micro.integrator.extensions/org.wso2.micro.integrator.management.apis/`
- Authentication handler: `components/org.wso2.micro.integrator.security/`
- JWT token handling: Search for `JWTTokenProvider` in source

## Resolution Steps

1. **Try Basic Auth First**
   ```bash
   curl -k -u admin:admin https://localhost:9443/management/`
   ```

2. **Generate New Token**
   ```bash
   # If using OAuth, request new token
   curl -k -X POST https://localhost:9443/oauth2/token \
     -d "grant_type=password&username=admin&password=admin"
   ```

3. **Check Server Logs for Specific Error**
   ```bash
   tail -f wso2mi-repo/logs/wso2-loader.log | grep -A5 "Authentication failed"
   ```

4. **Restart with Clean caches**
   ```bash
   ./wso2mi.sh -clean
   ```

5. **Re-check configuration** - Look for recent changes in:
   - `deployment.toml`
   - `user-mgt.xml`
   - `axis2/axis2.xml`

## Useful API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `/management/service/health` | Server health check |
| `/management/apis` | List all APIs |
| `/management/sequences` | List sequences |
| `/management/endpoints` | List endpoints |

## If Nothing Works

1. Check WSO2 MI GitHub issues: https://github.com/wso2/product-micro-integrator/issues
2. Search for similar 401 issues
3. Check WSO2 Discord or mailing lists
4. Enable debug auth: Add to `log4j2.properties`:
   ```
   logger.auth.name=org.wso2.micro.integrator.security
   logger.auth.level=DEBUG
   ```