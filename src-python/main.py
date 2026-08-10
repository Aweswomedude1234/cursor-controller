#!/usr/bin/env python3
"""
MOUSE Backend - Hand Gesture & Eye Tracking Mouse Controller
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

from server import app, app_state  # noqa: F401
import uvicorn


async def main():
    """Main entry point"""
    logger.info("=" * 60)
    logger.info("MOUSE Backend v0.1.0")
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

    # The tracking loop is started by the FastAPI startup event once the
    # camera is live, so we only need to run the server here.
    await server.serve()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Shutting down...")
        sys.exit(0)
    except Exception as e:
        logger.error(f"Fatal error: {e}", exc_info=True)
        sys.exit(1)
