# WSO2 Micro Integrator Troubleshooting Skill

A skill for diagnosing and resolving common issues with WSO2 Micro Integrator, with particular focus on the Management API authentication.

## Description

This skill provides troubleshooting guidance for WSO2 Micro Integrator (MI) servers. It includes:
- Management API authentication diagnostics
- Common error patterns and solutions
- Diagnostic commands and API calls
- Links to relevant source code for deeper investigation

## Use Cases

- **Management API 401 Unauthorized** - Diagnose why authentication suddenly stopped working
- **Server startup issues** - Troubleshoot boot failures
- **Deployment problems** - Resolve CAR file deployment errors
- **Connector issues** - Fix missing or broken connector configurations

## Tools

- `mi_diagnose_auth` - Diagnose Management API authentication issues
- `mi_check_logs` - Extract and analyze server logs
- `mi_test_endpoint` - Test specific endpoints (health, APIs)
- `mi_get_config` - Retrieve and analyze configuration files

## Key Facts from Research

- Management API auth added in MI v1.1.0 (2019)
- OAuth 2.0 JWT authentication added in recent PR #4658 (Feb 2026)
- Default ports: 9443 (HTTPS), 9164 (HTTP)
- Default credentials: admin/admin

## Usage

```
/mi diagnose "getting 401 when calling management API"
/mi logs "extract last hour of errors"
/mi test endpoint "https://localhost:9443/management/..."
```

## Investigation Notes

**Context:** Management API login worked until a few weeks ago. This suggests:
- Possible causes: certificate expiry, user store changes, JWT config updates, MI version update
- Check: deployment logs, audit logs, user-mgt.xml changes, secure vault status