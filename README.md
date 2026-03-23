# WSO2 Micro Integrator Troubleshooting Skill

A OpenClaw skill for diagnosing and resolving common issues with WSO2 Micro Integrator.

## Features

- **Management API Diagnostics** - Diagnose 401/403 authentication issues
- **Log Analysis** - Extract and analyze server logs for errors
- **Endpoint Testing** - Test specific MI endpoints
- **Configuration Help** - Guide through common configuration issues

## Quick Start

```bash
# Diagnose auth issues
/mi diagnose "getting 401 when calling management API"

# Check logs
/mi logs "show recent errors"

# Test endpoint
/mi test endpoint "https://localhost:9443/management/service/health"
```

## Documentation

- [Management API Auth Troubleshooting](docs/management-api-auth.md)

## Requirements

- WSO2 Micro Integrator running locally or accessible via network
- Access to server logs
- Admin credentials for Management API

## Research Notes

This skill was created based on analysis of:
- WSO2 MI documentation (mi.docs.wso2.com)
- GitHub issues (github.com/wso2/product-micro-integrator)
- Management API authentication implementation (PR #596, #4658)

## Common Issues

| Issue | Likely Cause | Quick Fix |
|-------|--------------|-----------|
| 401 on Management API | Auth failed | Check credentials, JWT config |
| Server won't start | Port in use | Check for other MI instances |
| Deployment fails | CAR error | Check logs for dependency issues |
| Slow response | Heap memory | Increase -Xmx in startup script |