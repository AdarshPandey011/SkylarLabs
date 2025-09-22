#!/bin/bash

# Camera Test Script
# Usage: ./test-camera.sh <rtsp_url>

RTSP_URL=$1

if [ -z "$RTSP_URL" ]; then
    echo "Usage: ./test-camera.sh <rtsp_url>"
    echo "Example: ./test-camera.sh rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov"
    exit 1
fi

echo "Testing camera: $RTSP_URL"
echo "================================"

# Test 1: Check if URL is reachable
echo "1. Testing network connectivity..."
if curl -s --connect-timeout 5 --max-time 10 "$RTSP_URL" > /dev/null 2>&1; then
    echo "   ✅ Network connection successful"
else
    echo "   ❌ Network connection failed"
    echo "   This might be normal for RTSP URLs (they don't respond to HTTP)"
fi

# Test 2: Check if it's a valid RTSP URL
echo "2. Validating RTSP URL format..."
if [[ $RTSP_URL == rtsp://* ]]; then
    echo "   ✅ Valid RTSP URL format"
else
    echo "   ❌ Invalid RTSP URL format (should start with rtsp://)"
fi

# Test 3: Extract host and port
echo "3. Analyzing URL components..."
# Remove rtsp:// and get the part before the first /
URL_PART=$(echo $RTSP_URL | sed 's|rtsp://||' | cut -d'/' -f1)
# Check if there's a @ (username:password@host:port)
if [[ $URL_PART == *"@"* ]]; then
    # Extract host:port part after @
    HOST_PORT=$(echo $URL_PART | cut -d'@' -f2)
    HOST=$(echo $HOST_PORT | cut -d':' -f1)
    PORT=$(echo $HOST_PORT | cut -d':' -f2)
else
    HOST=$(echo $URL_PART | cut -d':' -f1)
    PORT=$(echo $URL_PART | cut -d':' -f2)
fi

if [ "$PORT" = "$HOST" ]; then
    PORT="554"  # Default RTSP port
fi

echo "   Host: $HOST"
echo "   Port: $PORT"

# Test 4: Test port connectivity
echo "4. Testing port connectivity..."
if nc -z -w5 "$HOST" "$PORT" 2>/dev/null; then
    echo "   ✅ Port $PORT is open on $HOST"
else
    echo "   ❌ Port $PORT is closed or unreachable on $HOST"
fi

# Test 5: Check if it's a demo stream
echo "5. Checking stream type..."
if [[ $RTSP_URL == *"wowzaec2demo"* ]]; then
    echo "   ℹ️  This is a demo stream (should work for testing)"
elif [[ $RTSP_URL == *"192.168"* ]] || [[ $RTSP_URL == *"10."* ]] || [[ $RTSP_URL == *"172."* ]]; then
    echo "   ℹ️  This appears to be a local IP camera"
else
    echo "   ℹ️  This appears to be an external stream"
fi

echo "================================"
echo "Summary:"
echo "- If you see ✅ for network/port tests, the camera should work"
echo "- If you see ❌, check your network connection or camera settings"
echo "- For demo streams (wowzaec2demo), they should always work"
echo ""
echo "To test with VLC:"
echo "1. Open VLC Media Player"
echo "2. Go to Media → Open Network Stream"
echo "3. Paste: $RTSP_URL"
echo "4. Click Play"
