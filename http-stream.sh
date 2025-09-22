#!/bin/bash

# Simple HTTP streaming script
# Usage: ./http-stream.sh <rtsp_url> <port>

RTSP_URL=$1
PORT=${2:-8080}

if [ -z "$RTSP_URL" ]; then
    echo "Usage: ./http-stream.sh <rtsp_url> [port]"
    echo "Example: ./http-stream.sh rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov 8080"
    exit 1
fi

echo "Starting HTTP stream from $RTSP_URL on port $PORT"
echo "Access stream at: http://localhost:$PORT/stream.m3u8"

ffmpeg -i "$RTSP_URL" \
    -c:v libx264 \
    -preset ultrafast \
    -tune zerolatency \
    -c:a aac \
    -f hls \
    -hls_time 2 \
    -hls_list_size 3 \
    -hls_flags delete_segments \
    /tmp/stream.m3u8 &

# Start simple HTTP server
cd /tmp && python3 -m http.server $PORT
