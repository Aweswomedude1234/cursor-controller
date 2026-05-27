#!/usr/bin/env python3
"""
Cursor Backend - Hand Gesture Mouse Controller
Entry point for the Python FastAPI server
"""
import asyncio
import logging
import sys
import os

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Add src-python to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from server import app, tracking_loop, app_state
import uvicorn


async def main():
    """Main entry point"""
    logger.info("=" * 60)
    logger.info("Cursor Backend v0.1.0")
    logger.info("Hand Gesture & Eye Tracking Mouse Controller")
    logger.info("=" * 60)

    # Create uvicorn config
    config = uvicorn.Config(
        app,
        host="127.0.0.1",
        port=9842,
        log_level="info",
    )
    server = uvicorn.Server(config)

    # Run server and tracking loop concurrently
    async with asyncio.TaskGroup() as tg:
        tg.create_task(server.serve())
        tg.create_task(tracking_loop())


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Shutting down...")
        sys.exit(0)
    except Exception as e:
        logger.error(f"Fatal error: {e}", exc_info=True)
        sys.exit(1)
