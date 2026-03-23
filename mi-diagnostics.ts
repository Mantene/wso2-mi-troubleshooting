/**
 * WSO2 MI Diagnostic Tools
 * Provides functions to diagnose common MI issues
 */

export interface DiagnosticResult {
  success: boolean;
  output: string;
  error?: string;
}

/**
 * Test Management API connectivity and authentication
 */
export async function mi_diagnose_auth(options: {
  host?: string;
  port?: number;
  useSsl?: boolean;
  username?: string;
  password?: string;
}): Promise<DiagnosticResult> {
  const host = options.host || "localhost";
  const port = options.port || 9443;
  const useSsl = options.useSsl !== false;
  const username = options.username || "admin";
  const password = options.password || "admin";
  
  const protocol = useSsl ? "https" : "http";
  const baseUrl = `${protocol}://${host}:${port}`;
  
  const tests = [
    { name: "Health Check", url: `${baseUrl}/management/service/health` },
    { name: "API List", url: `${baseUrl}/management/apis` },
    { name: "Sequence List", url: `${baseUrl}/management/sequences` },
  ];
  
  let results = "WSO2 MI Management API Diagnostics\n";
  results += "======================================\n\n";
  
  for (const test of tests) {
    try {
      const response = await fetch(test.url, {
        method: "GET",
        headers: {
          "Authorization": "Basic " + Buffer.from(`${username}:${password}`).toString("base64"),
          "Accept": "application/json"
        },
        // @ts-ignore - node fetch options
        agent: useSsl ? require("https").Agent({ rejectUnauthorized: false }) : undefined
      });
      
      results += `[${test.name}]\n`;
      results += `  URL: ${test.url}\n`;
      results += `  Status: ${response.status}\n`;
      
      if (response.ok) {
        const data = await response.json();
        results += `  Result: OK\n`;
        if (data.list) {
          results += `  Count: ${data.list.length} items\n`;
        }
      } else if (response.status === 401) {
        results += `  Result: AUTHENTICATION FAILED (401)\n`;
        results += `  ⚠️  Check credentials, JWT config, or user store\n`;
      } else if (response.status === 403) {
        results += `  Result: FORBIDDEN (403)\n`;
        results += `  ⚠️  User exists but lacks permissions\n`;
      } else {
        results += `  Result: ERROR\n`;
      }
      results += "\n";
    } catch (err) {
      results += `[${test.name}]\n`;
      results += `  Status: CONNECTION FAILED\n`;
      results += `  Error: ${err instanceof Error ? err.message : String(err)}\n\n`;
    }
  }
  
  results += "\nCommon Fixes:\n";
  results += "-------------\n";
  results += "1. Check if server is running: ps aux | grep wso2\n";
  results += "2. Verify credentials in user-mgt.xml\n";
  results += "3. Check for certificate issues: openssl s_client -connect localhost:9443\n";
  results += "4. Review logs: tail -f wso2mi-repo/logs/wso2-loader.log\n";
  
  return { success: true, output: results };
}

/**
 * Parse and analyze MI logs
 */
export function mi_check_logs(options: {
  logPath?: string;
  pattern?: string;
  lines?: number;
}): DiagnosticResult {
  const logPath = options.logPath || "/opt/wso2mi/logs/wso2-loader.log";
  const pattern = options.pattern || "ERROR";
  const lines = options.lines || 100;
  
  // This would read actual logs in production
  // For now, return diagnostic commands
  const commands = `# Extract last ${lines} lines matching '${pattern}':
grep -i '${pattern}' ${logPath} | tail -${lines}

# Check auth failures:
grep -iE 'authentication|401|unauthorized' ${logPath} | tail -20

# Check recent startups:
grep -i 'starting\|started' ${logPath} | tail -10

# Check for exceptions:
grep -i 'exception\|error' ${logPath} | tail -30`;

  return {
    success: true,
    output: `Log Analysis Commands\n=======================\n\nTo analyze logs on your MI server, run:\n\n${commands}\n\nNote: Adjust logPath if your MI is installed elsewhere.`
  };
}

/**
 * Test a specific endpoint
 */
export async function mi_test_endpoint(options: {
  url: string;
  method?: string;
  username?: string;
  password?: string;
  body?: string;
}): Promise<DiagnosticResult> {
  const method = options.method || "GET";
  const username = options.username || "admin";
  const password = options.password || "admin";
  
  try {
    const response = await fetch(options.url, {
      method,
      headers: {
        "Authorization": "Basic " + Buffer.from(`${username}:${password}`).toString("base64"),
        "Content-Type": "application/json"
      }
    });
    
    const statusText = response.ok ? "SUCCESS" : "FAILED";
    let output = `Endpoint Test: ${options.url}\n`;
    output += `Method: ${method}\n`;
    output += `Status: ${response.status} (${statusText})\n`;
    
    if (response.ok) {
      const text = await response.text();
      output += `\nResponse:\n${text.substring(0, 1000)}`;
    } else {
      const text = await response.text();
      output += `\nError Response:\n${text.substring(0, 500)}`;
    }
    
    return { success: response.ok, output };
  } catch (err) {
    return {
      success: false,
      output: "",
      error: err instanceof Error ? err.message : String(err)
    };
  }
}