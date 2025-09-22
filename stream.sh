#!/bin/bash

# Simple RTMP streaming script
# Usage: ./stream.sh <rtsp_url> <stream_key>

RTSP_URL=$1
STREAM_KEY=$2
RTMP_URL="rtmp://localhost:1935/live"

if [ -z "$RTSP_URL" ] || [ -z "$STREAM_KEY" ]; then
    echo "Usage: ./stream.sh <rtsp_url> <stream_key>"
    echo "Example: ./stream.sh rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov camera-001"
    exit 1
fi

echo "Starting stream from $RTSP_URL to $RTMP_URL/$STREAM_KEY"

ffmpeg -i "$RTSP_URL" \
    -c:v libx264 \
    -preset ultrafast \
    -tune zerolatency \
    -c:a aac \
    -f flv \
    "$RTMP_URL/$STREAM_KEY"
