# LightX Status Polling Fix

## Problem Identified
The LightX integration was working perfectly, but the try-on was timing out because the code was only checking for `"completed"` status, while LightX actually returns `"active"` status when the try-on is ready.

## Analysis from Logs
From the successful test run, we can see:

1. ✅ **Image Uploads Working**: Both user photo and clothing image uploaded successfully
2. ✅ **Try-on Request Working**: Successfully submitted with orderId: `ccbb69a4d7bb4b06bfe9c53436efc7b9`
3. ✅ **Status Polling Working**: Getting proper responses from LightX API
4. ❌ **Status Logic Issue**: Code was waiting for `"completed"` but LightX returns `"active"` with output URL

### Key Log Evidence:
```
2025-09-25 16:55:51 - LightX status response: {"statusCode":2000,"message":"SUCCESS","body":{"orderId":"ccbb69a4d7bb4b06bfe9c53436efc7b9","status":"active","prompt":null,"output":"https://d3aa3s3yhl0emm.cloudfront.net/output/lx/aivirtualtryon/ccbb69a4d7bb4b06bfe9c53436efc7b9_768x1024.jpg","mask":null,"queuedAt":null,"generatedTime":13,"skintoneList":null,"outputData":null}}
```

**The try-on was actually COMPLETE** with output URL available, but the code kept waiting for `"completed"` status.

## Fix Applied

### Before (Incorrect):
```kotlin
when (status.lowercase()) {
    "completed" -> {
        // Only checked for completed status
        val output = json.getJSONObject("body").optString("output", "")
        return output
    }
    "init", "active" -> {
        // Treated active as still processing
        Thread.sleep(waitTimeMs)
    }
}
```

### After (Fixed):
```kotlin
when (status.lowercase()) {
    "completed", "active" -> {
        val output = json.getJSONObject("body").optString("output", "")
        if (output.isBlank()) {
            if (status.lowercase() == "completed") {
                throw RuntimeException("LightX returned completed status but no output URL")
            } else {
                // Active status but no output yet - continue waiting
                logger.info("Try-on still processing (status: {}), waiting {} seconds...", status, waitTimeMs / 1000)
                attempts++
                if (attempts < maxAttempts) {
                    Thread.sleep(waitTimeMs)
                }
                return@use // Continue to next iteration
            }
        }
        // Both completed and active with output URL are considered success
        logger.info("Try-on completed successfully (status: {}), output URL: {}", status, output)
        return output
    }
    "failed" -> {
        val errorMessage = json.getJSONObject("body").optString("error", "Unknown error")
        throw RuntimeException("LightX try-on generation failed: $errorMessage")
    }
    "init" -> {
        // Only init status means still processing
        logger.info("Try-on still processing (status: {}), waiting {} seconds...", status, waitTimeMs / 1000)
        attempts++
        if (attempts < maxAttempts) {
            Thread.sleep(waitTimeMs)
        }
    }
}
```

## Key Changes

1. **Accept Both "completed" and "active" Status**: When either status has an output URL, consider it successful
2. **Smart Output URL Check**: If status is "active" but no output URL, continue waiting
3. **Better Logging**: Show which status triggered the success
4. **Proper Flow Control**: Use `return@use` to continue the loop when needed

## Expected Results

With this fix, the try-on should complete successfully because:

1. **LightX returns "active" status** when try-on is ready (as seen in logs)
2. **Output URL is available** in the response (as seen in logs)
3. **Code now recognizes this as success** instead of timing out

## Test Results Expected

The next test should show:
```
2025-09-25 16:55:51 - Try-on completed successfully (status: active), output URL: https://d3aa3s3yhl0emm.cloudfront.net/output/lx/aivirtualtryon/ccbb69a4d7bb4b06bfe9c53436efc7b9_768x1024.jpg
```

Instead of timing out after 30 seconds.

## Status Flow Understanding

Based on the logs and LightX behavior:
- `"init"` → Try-on is queued/starting
- `"active"` → Try-on is processing OR completed (check for output URL)
- `"completed"` → Try-on is finished (should have output URL)
- `"failed"` → Try-on failed

The key insight is that `"active"` status can mean either "processing" or "completed with result available".

