"""
Celery Tasks for Crawler App

Background tasks for scheduled and manual crawling.
"""

import logging
from celery import shared_task
from django.utils import timezone

from .services.crawler import PublicationCrawler
from search_engine.services.indexer import IndexBuilder
from .models import CrawlStats

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def run_scheduled_crawl(self):
    """
    Scheduled task to crawl publications and rebuild index.
    
    Runs weekly as configured in settings.CELERY_BEAT_SCHEDULE
    """
    try:
        logger.info("Starting scheduled crawl...")
        
        # Create crawl stats entry
        crawl_stat = CrawlStats.objects.create(
            target_url=PublicationCrawler.BASE_URL,
            status='running',
            triggered_by='scheduled'
        )
        
        start_time = timezone.now()
        
        # Run crawler
        crawler = PublicationCrawler(max_pages=20)
        result = crawler.crawl()
        
        # Rebuild index
        logger.info("Rebuilding search index...")
        indexer = IndexBuilder()
        index_result = indexer.build_index()
        
        # Update stats
        duration = (timezone.now() - start_time).total_seconds()
        crawl_stat.publications_count = result['new_publications']
        crawl_stat.pages_crawled = result['pages_crawled']
        crawl_stat.duration_seconds = duration
        crawl_stat.status = 'completed'
        crawl_stat.save()
        
        logger.info(f"Scheduled crawl completed. New publications: {result['new_publications']}")
        
        return {
            'status': 'success',
            'new_publications': result['new_publications'],
            'pages_crawled': result['pages_crawled'],
            'index_entries': index_result.get('entries_created', 0)
        }
        
    except Exception as exc:
        logger.error(f"Scheduled crawl failed: {exc}")
        
        # Update stats with error
        if 'crawl_stat' in locals():
            crawl_stat.status = 'failed'
            crawl_stat.error_message = str(exc)
            crawl_stat.save()
        
        # Retry in 1 hour
        self.retry(exc=exc, countdown=3600)


@shared_task
def run_manual_crawl():
    """
    Manual crawl trigger.
    
    Called via API endpoint for testing.
    """
    try:
        logger.info("Starting manual crawl...")
        
        # Create crawl stats entry
        crawl_stat = CrawlStats.objects.create(
            target_url=PublicationCrawler.BASE_URL,
            status='running',
            triggered_by='manual'
        )
        
        start_time = timezone.now()
        
        # Run crawler with fewer pages for manual trigger
        crawler = PublicationCrawler(max_pages=5)
        result = crawler.crawl()
        
        # Rebuild index
        indexer = IndexBuilder()
        index_result = indexer.build_index()
        
        # Update stats
        duration = (timezone.now() - start_time).total_seconds()
        crawl_stat.publications_count = result['new_publications']
        crawl_stat.pages_crawled = result['pages_crawled']
        crawl_stat.duration_seconds = duration
        crawl_stat.status = 'completed'
        crawl_stat.save()
        
        logger.info(f"Manual crawl completed. New publications: {result['new_publications']}")
        
        return {
            'status': 'success',
            'crawl_id': crawl_stat.id,
            'new_publications': result['new_publications']
        }
        
    except Exception as exc:
        logger.error(f"Manual crawl failed: {exc}")
        
        if 'crawl_stat' in locals():
            crawl_stat.status = 'failed'
            crawl_stat.error_message = str(exc)
            crawl_stat.save()
        
        raise
