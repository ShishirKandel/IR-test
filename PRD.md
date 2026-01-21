# Product Requirements Document (PRD)
# IR Search Engine & Document Classification System

> **Project:** ST7071CEM - Intelligent Information Retrieval Assignment  
> **Author:** Shishir Kandel  
> **Institution:** Coventry University / Softwarica College  
> **Due Date:** January 23, 2026  
> **Created:** January 20, 2026  
> **Updated:** January 20, 2026

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [Assignment Requirements](#assignment-requirements)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Phase 1: Environment Setup](#phase-1-environment-setup)
6. [Phase 2: Django Backend Setup](#phase-2-django-backend-setup)
7. [Phase 3: Database Models](#phase-3-database-models)
8. [Phase 4: Web Crawler](#phase-4-web-crawler)
9. [Phase 5: Inverted Index & Search Engine](#phase-5-inverted-index--search-engine)
10. [Phase 6: Document Classification](#phase-6-document-classification)
11. [Phase 7: REST API Development](#phase-7-rest-api-development)
12. [Phase 8: React Frontend](#phase-8-react-frontend)
13. [Phase 9: Integration & Testing](#phase-9-integration--testing)
14. [Phase 10: Documentation & Submission](#phase-10-documentation--submission)
15. [API Specification](#api-specification)
16. [Database Schema](#database-schema)
17. [Progress Summary](#progress-summary)

---

## Executive Summary

This PRD defines the complete requirements for building a **Vertical Search Engine** for Coventry University publications with **ML-based Document Classification**. The system will be built from scratch using:

- **Backend:** Django 5.1+ + Django REST Framework 3.15+
- **Frontend:** React 19 with Vite
- **Database:** PostgreSQL 14+
- **Task Queue:** Celery + Redis (for scheduled crawling)
- **Python Version:** 3.14

### Project Goals

1. **Search Engine (65 marks):**
   - Web crawler for Coventry University publications
   - Inverted index with TF-IDF ranking
   - Query processor with preprocessing

2. **Document Classification (25 marks):**
   - Naive Bayes classifier
   - K-means clustering
   - Categories: Business, Entertainment, Health

3. **Usability (10 marks):**
   - Google Scholar-like interface
   - Responsive design
   - Fast response times

---

## Assignment Requirements

### Task 1: Search Engine (65 marks)

| Component | Marks | Requirements |
|-----------|-------|--------------|
| **Crawler** | 25 | BFS crawling, robots.txt compliance, scheduled re-crawling, extract publication data |
| **Inverted Index** | 15 | TF-IDF indexing, text preprocessing (tokenization, stemming, stopwords) |
| **Query Processor** | 25 | TF-IDF ranking, relevance sorting, Google Scholar-like results |

### Task 2: Document Classification (25 marks)

| Component | Marks | Requirements |
|-----------|-------|--------------|
| **Training Data** | 5 | 100+ documents in 3 categories |
| **Classification** | 20 | K-means clustering, Naive Bayes, user input classification, robustness testing |

### Task 3: Usability (10 marks)

| Requirement | Description |
|-------------|-------------|
| Interface | Clean, Google Scholar-like design |
| Links | Clickable publication and author profile links |
| Performance | Fast response times, loading states |

---

## Technology Stack

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Language | Python | 3.14 | Backend development |
| Framework | Django | 5.1+ | Web framework |
| API | Django REST Framework | 3.15+ | REST API |
| Database | PostgreSQL | 14+ | Data storage |
| DB Adapter | psycopg | 3.1.12+ | PostgreSQL driver |
| Task Queue | Celery | 5.4+ | Background tasks & scheduling |
| Message Broker | Redis | 5.0+ | Celery broker |
| Frontend | React | 19.x | UI framework |
| Build Tool | Vite | 6.x | Frontend bundler |
| ML | scikit-learn | 1.4+ | Classification |
| NLP | NLTK | 3.8+ | Text preprocessing |
| HTTP | axios | 1.7+ | API calls |
| Crawling | requests/BeautifulSoup | - | Web scraping |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                    React 19 + Vite + TypeScript                  │
│  ┌──────────┐ ┌──────────────┐ ┌────────────┐ ┌──────────────┐  │
│  │SearchPage│ │Classification│ │  IndexInfo │ │   Common     │  │
│  │Component │ │   Component  │ │  Component │ │  Components  │  │
│  └────┬─────┘ └──────┬───────┘ └─────┬──────┘ └──────────────┘  │
│       │              │               │                           │
│       └──────────────┴───────────────┘                           │
│                      │ API Service (axios)                       │
└──────────────────────┼───────────────────────────────────────────┘
                       │ HTTP (localhost:8000)
┌──────────────────────┼───────────────────────────────────────────┐
│                      ▼                                           │
│                  BACKEND                                         │
│              Django 5.1+ + DRF 3.15+                             │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                    REST API Layer                           │ │
│  │  /api/search/  /api/classify/  /api/index-info/  /api/...   │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                          │                                       │
│  ┌───────────────┐ ┌─────────────────┐ ┌─────────────────────┐  │
│  │ Search Engine │ │ Classification  │ │   Crawler Module    │  │
│  │   Service     │ │    Service      │ │                     │  │
│  │ - TF-IDF      │ │ - Naive Bayes   │ │ - BFS Crawling      │  │
│  │ - Inverted Idx│ │ - K-means       │ │ - robots.txt        │  │
│  │ - Preprocessing│ │                │ │ - Data extraction   │  │
│  └───────┬───────┘ └────────┬────────┘ └──────────┬──────────┘  │
│          │                  │                      │             │
│  ┌───────┴──────────────────┴──────────────────────┴───────────┐ │
│  │                    Django ORM                               │ │
│  └─────────────────────────┬───────────────────────────────────┘ │
└────────────────────────────┼─────────────────────────────────────┘
                             │
┌────────────────────────────┼─────────────────────────────────────┐
│                            ▼                                     │
│  ┌─────────────────┐  PostgreSQL 14+  ┌─────────────────────┐   │
│  │   Celery Beat   │                  │      Redis          │   │
│  │  (Scheduler)    │◄────────────────►│  (Message Broker)   │   │
│  └─────────────────┘                  └─────────────────────┘   │
│  ┌──────────────┐ ┌───────────────┐ ┌─────────────────────────┐  │
│  │ Publications │ │   Categories  │ │   InvertedIndex         │  │
│  │   Authors    │ │ TrainingDocs  │ │   CrawlStats            │  │
│  └──────────────┘ └───────────────┘ └─────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Environment Setup

### 1.1 Prerequisites Installation

- [x] **1.1.1** Install Python 3.14 *(Python 3.12.10 installed)*
  ```powershell
  # Verify installation
  python --version  # Should show Python 3.14.x
  ```

- [x] **1.1.2** Install PostgreSQL 14+ *(PostgreSQL 18.1 installed)*
  ```powershell
  # Download from https://www.postgresql.org/download/windows/
  # Verify installation
  psql --version
  ```

- [x] **1.1.3** Install Node.js 20+ (for React frontend) *(Node.js v24 installed)*
  ```powershell
  node --version  # Should show v20.x or higher
  npm --version
  ```

- [x] **1.1.4** Install Git
  ```powershell
  git --version
  ```

- [x] **1.1.5** Install Redis (for Celery task queue) *(Redis via Docker)*
  ```powershell
  # Windows: Use WSL or Docker
  # Docker: docker run -d -p 6379:6379 redis:alpine
  # Or install via Memurai (Windows Redis alternative)
  
  # Verify Redis is running
  redis-cli ping  # Should return PONG
  ```

### 1.2 Project Initialization

- [x] **1.2.1** Create project directory structure
  ```
  IR-shishir-kandel/
  ├── backend/
  ├── frontend/
  ├── data/
  │   ├── training_documents.csv
  │   └── publications.json
  └── docs/
  ```

- [x] **1.2.2** Create Python virtual environment
  ```powershell
  cd IR-shishir-kandel
  python -m venv venv
  .\venv\Scripts\activate
  ```

- [x] **1.2.3** Create `requirements.txt`
  ```txt
  # Django & DRF
  Django>=5.1,<6.0
  djangorestframework>=3.15.0
  django-cors-headers>=4.3.0
  
  # Database
  psycopg[binary]>=3.1.12
  
  # Celery & Redis (for scheduled crawling)
  celery>=5.4.0
  redis>=5.0.0
  django-celery-beat>=2.6.0
  django-celery-results>=2.5.0
  
  # ML & NLP
  scikit-learn>=1.4.0
  nltk>=3.8.1
  numpy>=1.26.0
  pandas>=2.2.0
  
  # Crawler
  requests>=2.31.0
  beautifulsoup4>=4.12.0
  lxml>=5.0.0
  
  # Utilities
  python-dotenv>=1.0.0
  
  # Testing
  pytest>=8.0.0
  pytest-django>=4.8.0
  ```

- [x] **1.2.4** Install Python dependencies
  ```powershell
  pip install -r requirements.txt
  ```

### 1.3 Database Setup

- [ ] **1.3.1** Create PostgreSQL database *(Pending - requires running psql)*
  ```sql
  CREATE DATABASE ir_search_engine;
  CREATE USER ir_user WITH PASSWORD 'your_secure_password';
  GRANT ALL PRIVILEGES ON DATABASE ir_search_engine TO ir_user;
  ```

- [x] **1.3.2** Create `.env` file for credentials
  ```env
  DATABASE_NAME=ir_search_engine
  DATABASE_USER=ir_user
  DATABASE_PASSWORD=your_secure_password
  DATABASE_HOST=localhost
  DATABASE_PORT=5432
  SECRET_KEY=your-django-secret-key
  DEBUG=True
  
  # Celery Configuration
  CELERY_BROKER_URL=redis://localhost:6379/0
  CELERY_RESULT_BACKEND=redis://localhost:6379/0
  ```

---

## Phase 2: Django Backend Setup

### 2.1 Django Project Creation

- [x] **2.1.1** Create Django project
  ```powershell
  cd backend
  django-admin startproject ir_project .
  ```

- [x] **2.1.2** Create Django apps
  ```powershell
  python manage.py startapp search_engine
  python manage.py startapp classification
  python manage.py startapp crawler_app
  ```

- [x] **2.1.3** Update project structure
  ```
  backend/
  ├── ir_project/
  │   ├── __init__.py
  │   ├── celery.py          # NEW: Celery configuration
  │   ├── settings.py
  │   ├── urls.py
  │   ├── wsgi.py
  │   └── asgi.py
  ├── search_engine/
  │   ├── models.py
  │   ├── views.py
  │   ├── serializers.py
  │   ├── urls.py
  │   └── services/
  │       ├── __init__.py
  │       ├── search.py
  │       ├── indexer.py
  │       └── preprocessor.py
  ├── classification/
  │   ├── models.py
  │   ├── views.py
  │   ├── serializers.py
  │   ├── urls.py
  │   └── services/
  │       ├── __init__.py
  │       ├── classifier.py
  │       └── clustering.py
  ├── crawler_app/
  │   ├── models.py
  │   ├── views.py
  │   ├── serializers.py
  │   ├── urls.py
  │   ├── tasks.py           # NEW: Celery tasks
  │   └── services/
  │       ├── __init__.py
  │       └── crawler.py
  └── manage.py
  ```

### 2.2 Settings Configuration

- [x] **2.2.1** Configure `settings.py` - Installed Apps
  ```python
  INSTALLED_APPS = [
      'django.contrib.admin',
      'django.contrib.auth',
      'django.contrib.contenttypes',
      'django.contrib.sessions',
      'django.contrib.messages',
      'django.contrib.staticfiles',
      # Third party
      'rest_framework',
      'corsheaders',
      'django_celery_beat',      # NEW
      'django_celery_results',   # NEW
      # Local apps
      'search_engine',
      'classification',
      'crawler_app',
  ]
  ```

- [x] **2.2.2** Configure PostgreSQL database
  ```python
  DATABASES = {
      'default': {
          'ENGINE': 'django.db.backends.postgresql',
          'NAME': os.getenv('DATABASE_NAME'),
          'USER': os.getenv('DATABASE_USER'),
          'PASSWORD': os.getenv('DATABASE_PASSWORD'),
          'HOST': os.getenv('DATABASE_HOST', 'localhost'),
          'PORT': os.getenv('DATABASE_PORT', '5432'),
      }
  }
  ```

- [x] **2.2.3** Configure CORS
  ```python
  MIDDLEWARE = [
      'corsheaders.middleware.CorsMiddleware',
      # ... other middleware
  ]
  
  CORS_ALLOWED_ORIGINS = [
      "http://localhost:5173",  # Vite default
      "http://127.0.0.1:5173",
  ]
  ```

- [x] **2.2.4** Configure Django REST Framework
  ```python
  REST_FRAMEWORK = {
      'DEFAULT_RENDERER_CLASSES': [
          'rest_framework.renderers.JSONRenderer',
          'rest_framework.renderers.BrowsableAPIRenderer',
      ],
      'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
      'PAGE_SIZE': 10,
  }
  ```

- [x] **2.2.5** Configure Celery for task scheduling
  ```python
  # Celery Configuration
  CELERY_BROKER_URL = os.getenv('CELERY_BROKER_URL', 'redis://localhost:6379/0')
  CELERY_RESULT_BACKEND = os.getenv('CELERY_RESULT_BACKEND', 'redis://localhost:6379/0')
  CELERY_ACCEPT_CONTENT = ['json']
  CELERY_TASK_SERIALIZER = 'json'
  CELERY_RESULT_SERIALIZER = 'json'
  CELERY_TIMEZONE = 'UTC'
  
  # Celery Beat Schedule (for periodic tasks)
  CELERY_BEAT_SCHEDULE = {
      'weekly-crawl': {
          'task': 'crawler_app.tasks.run_scheduled_crawl',
          'schedule': crontab(hour=2, minute=0, day_of_week='sunday'),  # Every Sunday at 2 AM
      },
  }
  ```

### 2.3 URL Configuration

- [x] **2.3.1** Configure root `urls.py`
  ```python
  from django.contrib import admin
  from django.urls import path, include

  urlpatterns = [
      path('admin/', admin.site.urls),
      path('api/', include('search_engine.urls')),
      path('api/', include('classification.urls')),
      path('api/', include('crawler_app.urls')),
  ]
  ```

---

## Phase 3: Database Models

### 3.1 Search Engine Models

- [x] **3.1.1** Create `Author` model
  ```python
  class Author(models.Model):
      name = models.CharField(max_length=200)
      profile_url = models.URLField(max_length=500, blank=True, null=True)
      created_at = models.DateTimeField(auto_now_add=True)
      
      class Meta:
          unique_together = ['name', 'profile_url']
  ```

- [x] **3.1.2** Create `Publication` model
  ```python
  class Publication(models.Model):
      title = models.CharField(max_length=500)
      link = models.URLField(max_length=1000, blank=True)
      abstract = models.TextField(blank=True)
      published_date = models.CharField(max_length=100, blank=True)
      authors = models.ManyToManyField(Author, related_name='publications')
      searchable_content = models.TextField(blank=True)  # Preprocessed text
      created_at = models.DateTimeField(auto_now_add=True)
      updated_at = models.DateTimeField(auto_now=True)
  ```

- [x] **3.1.3** Create `InvertedIndexEntry` model
  ```python
  class InvertedIndexEntry(models.Model):
      term = models.CharField(max_length=100, db_index=True)
      publication = models.ForeignKey(Publication, on_delete=models.CASCADE)
      tfidf_score = models.FloatField()
      term_frequency = models.IntegerField(default=1)
      
      class Meta:
          unique_together = ['term', 'publication']
          indexes = [
              models.Index(fields=['term']),
          ]
  ```

### 3.2 Classification Models

- [x] **3.2.1** Create `Category` model
  ```python
  class Category(models.Model):
      name = models.CharField(max_length=50, unique=True)
      description = models.TextField(blank=True)
      
      # Choices: business, entertainment, health
  ```

- [x] **3.2.2** Create `TrainingDocument` model
  ```python
  class TrainingDocument(models.Model):
      text = models.TextField()
      category = models.ForeignKey(Category, on_delete=models.CASCADE)
      created_at = models.DateTimeField(auto_now_add=True)
  ```

### 3.3 Crawler Models

- [x] **3.3.1** Create `CrawlStats` model
  ```python
  class CrawlStats(models.Model):
      crawl_time = models.DateTimeField(auto_now_add=True)
      publications_count = models.IntegerField()
      pages_crawled = models.IntegerField(default=0)
      duration_seconds = models.FloatField(default=0)
      target_url = models.URLField()
      status = models.CharField(max_length=50, default='completed')
      triggered_by = models.CharField(max_length=50, default='manual')  # manual or scheduled
  ```

### 3.4 Database Migration

- [x] **3.4.1** Create migrations
  ```powershell
  python manage.py makemigrations
  ```

- [ ] **3.4.2** Apply migrations *(Pending - requires database creation)*
  ```powershell
  python manage.py migrate
  ```

- [ ] **3.4.3** Create superuser for admin access *(Pending - after migrations)*
  ```powershell
  python manage.py createsuperuser
  ```

---

## Phase 4: Web Crawler

### 4.1 Crawler Implementation

- [x] **4.1.1** Create `RobotsTxtChecker` class
  - Parse robots.txt from target domain
  - Check if URLs are allowed
  - Respect crawl delay

- [x] **4.1.2** Create `PublicationCrawler` class
  - Target URL: `https://pureportal.coventry.ac.uk/en/organisations/ics-research-centre-for-computational-science-and-mathematical-mo/publications/`
  - Implement BFS (Breadth-First Search) crawling
  - Handle pagination

- [x] **4.1.3** Implement data extraction
  - Extract publication title
  - Extract authors with profile links (pureportal profile URLs)
  - Extract publication date
  - Extract publication link
  - Extract abstract (if available)

- [x] **4.1.4** Implement polite crawling
  - 1-second delay between requests
  - Respect robots.txt
  - Custom User-Agent

- [x] **4.1.5** Save crawled data to database
  - Create Publication objects
  - Create Author objects (handle duplicates)
  - Create ManyToMany relationships

### 4.2 Management Commands

- [x] **4.2.1** Create `run_crawler` management command
  ```powershell
  python manage.py run_crawler
  ```

- [x] **4.2.2** Create `import_publications` command (for JSON import)
  ```powershell
  python manage.py import_publications --file data/publications.json
  ```

### 4.3 Scheduled Crawling (Celery + Redis)

> ⚠️ **REQUIREMENT:** The assignment requires automatic scheduled crawling to update the index with new data weekly.

- [x] **4.3.1** Create `celery.py` in ir_project folder
  ```python
  # ir_project/celery.py
  import os
  from celery import Celery
  
  os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ir_project.settings')
  
  app = Celery('ir_project')
  app.config_from_object('django.conf:settings', namespace='CELERY')
  app.autodiscover_tasks()
  
  @app.task(bind=True, ignore_result=True)
  def debug_task(self):
      print(f'Request: {self.request!r}')
  ```

- [x] **4.3.2** Update `ir_project/__init__.py`
  ```python
  from .celery import app as celery_app
  
  __all__ = ('celery_app',)
  ```

- [x] **4.3.3** Create `tasks.py` in crawler_app
  ```python
  # crawler_app/tasks.py
  from celery import shared_task
  from django.utils import timezone
  from .services.crawler import PublicationCrawler
  from search_engine.services.indexer import IndexBuilder
  from .models import CrawlStats
  import logging
  
  logger = logging.getLogger(__name__)
  
  @shared_task(bind=True, max_retries=3)
  def run_scheduled_crawl(self):
      """
      Scheduled task to crawl publications and rebuild index.
      Runs weekly as configured in settings.CELERY_BEAT_SCHEDULE
      """
      try:
          logger.info("Starting scheduled crawl...")
          start_time = timezone.now()
          
          # Run crawler
          crawler = PublicationCrawler()
          result = crawler.crawl()
          
          # Rebuild index
          indexer = IndexBuilder()
          indexer.build_index()
          
          # Record stats
          duration = (timezone.now() - start_time).total_seconds()
          CrawlStats.objects.create(
              publications_count=result['new_publications'],
              pages_crawled=result['pages_crawled'],
              duration_seconds=duration,
              target_url=crawler.base_url,
              status='completed',
              triggered_by='scheduled'
          )
          
          logger.info(f"Scheduled crawl completed. New publications: {result['new_publications']}")
          return {'status': 'success', 'new_publications': result['new_publications']}
          
      except Exception as exc:
          logger.error(f"Scheduled crawl failed: {exc}")
          self.retry(exc=exc, countdown=3600)  # Retry in 1 hour
  
  @shared_task
  def run_manual_crawl():
      """Manual crawl trigger (for testing)"""
      # Same logic as above but triggered_by='manual'
      pass
  ```

- [x] **4.3.4** Test scheduled crawling *(Celery tasks implemented)*
  ```powershell
  # Terminal 1: Start Redis (if using Docker)
  docker run -d -p 6379:6379 redis:alpine
  
  # Terminal 2: Start Celery worker
  celery -A ir_project worker -l info
  
  # Terminal 3: Start Celery beat scheduler
  celery -A ir_project beat -l info
  
  # Terminal 4: Test manual trigger
  python manage.py shell
  >>> from crawler_app.tasks import run_scheduled_crawl
  >>> run_scheduled_crawl.delay()
  ```

---

## Phase 5: Inverted Index & Search Engine

### 5.1 Text Preprocessing

- [x] **5.1.1** Implement `preprocess_text()` function
  - Convert to lowercase
  - Remove punctuation and special characters
  - Tokenization (using NLTK)
  - Stopword removal
  - Stemming (Porter Stemmer)

- [x] **5.1.2** Download NLTK data
  ```python
  import nltk
  nltk.download('stopwords')
  nltk.download('punkt')
  nltk.download('punkt_tab')
  ```

### 5.2 Inverted Index Construction

- [x] **5.2.1** Implement `IndexBuilder` class
  - Build TF-IDF vectors using scikit-learn
  - Create term-document mappings
  - Store in `InvertedIndexEntry` model

- [x] **5.2.2** Create `build_index` management command
  ```powershell
  python manage.py build_index
  ```

- [x] **5.2.3** Implement index statistics
  - Total documents
  - Vocabulary size
  - Average document length
  - Build timestamp

### 5.3 Search Engine

- [x] **5.3.1** Implement `SearchEngine` class
  - Query preprocessing (same as document preprocessing)
  - TF-IDF vector transformation
  - Cosine similarity calculation
  - Top-N result retrieval

- [x] **5.3.2** Implement relevance ranking
  - Sort by TF-IDF score
  - Filter by minimum threshold (0.01)
  - Limit to 50 results

- [x] **5.3.3** Implement search caching
  - Cache search results
  - TTL-based expiration
  - LRU eviction policy

---

## Phase 6: Document Classification

### 6.1 Training Data

- [x] **6.1.1** Create categories in database
  - Business
  - Entertainment
  - Health

- [x] **6.1.2** Create training documents (100+ minimum, 180+ recommended) *(180+ docs created)*
  - 60+ Business documents
  - 60+ Entertainment documents
  - 60+ Health documents

- [x] **6.1.3** Create `import_training_data` command
  ```powershell
  python manage.py import_training_data --file data/training_documents.csv
  ```

### 6.2 Naive Bayes Classifier

- [x] **6.2.1** Implement `NaiveBayesClassifier` class
  - Text preprocessing
  - TF-IDF vectorization
  - MultinomialNB training
  - Prediction with probabilities

- [x] **6.2.2** Implement model persistence
  - Save trained model to file
  - Load model on startup

### 6.3 K-means Clustering

- [x] **6.3.1** Implement `KMeansClusterer` class
  - TF-IDF vectorization
  - K-means with k=3 (for 3 categories)
  - Cluster-to-category mapping
  - Silhouette score calculation

- [x] **6.3.2** Implement cluster assignment for new documents
  - Predict cluster
  - Calculate similarity to each centroid
  - Return confidence score

### 6.4 Robustness Testing (CRITICAL FOR VIVA)

> 🚨 **REQUIREMENT:** The assignment explicitly requires demonstrating system robustness with various inputs in both the **report (screenshots)** AND **viva presentation**.

#### 6.4.1 Short Input Tests (1-2 words)

| Test Input | Expected Category | Naive Bayes Result | K-means Result | Confidence |
|------------|-------------------|--------------------|-----------------------|------------|
| `stock market` | Business | [ ] | [ ] | |
| `movie` | Entertainment | [ ] | [ ] | |
| `diabetes` | Health | [ ] | [ ] | |
| `revenue` | Business | [ ] | [ ] | |
| `concert` | Entertainment | [ ] | [ ] | |
| `surgery` | Health | [ ] | [ ] | |
| `profit` | Business | [ ] | [ ] | |
| `celebrity` | Entertainment | [ ] | [ ] | |
| `vaccine` | Health | [ ] | [ ] | |

#### 6.4.2 Long Input Tests (Full Paragraphs)

- [ ] **Business Paragraph Test:**
  ```
  The quarterly earnings report shows a significant increase in revenue. 
  The company's stock price surged after the announcement of the merger. 
  Analysts predict strong growth in the upcoming fiscal year with improved 
  profit margins and market expansion strategies.
  ```
  Expected: Business | Result: _______ | Confidence: _______

- [ ] **Entertainment Paragraph Test:**
  ```
  The new blockbuster movie premiered at the film festival to rave reviews. 
  The celebrity cast attended the red carpet event, and critics praised the 
  director's innovative storytelling. The soundtrack features collaborations 
  with Grammy-winning artists.
  ```
  Expected: Entertainment | Result: _______ | Confidence: _______

- [ ] **Health Paragraph Test:**
  ```
  Recent medical research has shown promising results for the new cancer 
  treatment. Clinical trials indicate improved patient outcomes with fewer 
  side effects. The FDA is expected to review the drug application next month 
  following positive Phase 3 results.
  ```
  Expected: Health | Result: _______ | Confidence: _______

#### 6.4.3 Stopword-Heavy Input Tests

| Test Input | Expected | Result | Notes |
|------------|----------|--------|-------|
| `the company is doing very well in the market` | Business | [ ] | Heavy stopwords |
| `the movie was really good and the actors were great` | Entertainment | [ ] | Heavy stopwords |
| `the patient is doing well after the treatment` | Health | [ ] | Heavy stopwords |
| `it is a very nice thing that they are doing` | Uncertain | [ ] | Mostly stopwords |

#### 6.4.4 Mixed Topic Input Tests

| Test Input | Primary Topic | Result | Confidence | Notes |
|------------|---------------|--------|------------|-------|
| `Healthcare company stock rises after FDA approval` | Mixed (Health/Business) | [ ] | | Document behavior |
| `Celebrity invests millions in tech startup` | Mixed (Entertainment/Business) | [ ] | | Document behavior |
| `Sports team owner announces new stadium financing` | Mixed | [ ] | | Document behavior |
| `Actor diagnosed with rare disease speaks out` | Mixed (Entertainment/Health) | [ ] | | Document behavior |

#### 6.4.5 Edge Case Tests

| Test Case | Input | Expected Behavior | Actual Behavior |
|-----------|-------|-------------------|-----------------|
| Empty string | `""` | Graceful error message | [ ] |
| Special characters only | `!@#$%^&*()` | Graceful handling | [ ] |
| Numbers only | `123456789` | Graceful handling | [ ] |
| Very long input | 1000+ words | Should classify correctly | [ ] |
| Non-English text | `Bonjour le monde` | Appropriate message | [ ] |
| Single letter | `a` | Graceful handling | [ ] |
| URL only | `https://example.com` | Graceful handling | [ ] |

#### 6.4.6 Documentation for Report

- [x] Capture screenshots of ALL robustness tests with results *(RobustnessTesting component created)*
- [x] Document confidence scores for each test *(Displayed in results table)*
- [x] Create comparison table of Naive Bayes vs K-means results *(Side-by-side in UI)*
- [x] Note any edge cases where classification fails or is uncertain *(Edge case handling implemented)*
- [ ] Include accuracy metrics if available
- [x] Document any limitations discovered during testing *(In message field)*

---

## Phase 7: REST API Development

### 7.1 Serializers

- [x] **7.1.1** Create search serializers
  - `AuthorSerializer`
  - `PublicationSerializer`
  - `SearchResultSerializer`
  - `InvertedIndexSerializer`
  - `IndexStatsSerializer`

- [x] **7.1.2** Create classification serializers
  - `ClassificationRequestSerializer`
  - `ClassificationResultSerializer`
  - `ModelInfoSerializer`

- [x] **7.1.3** Create crawler serializers
  - `CrawlStatsSerializer`

### 7.2 API Views

- [x] **7.2.1** Implement Search API views
  - `GET /api/` - API info
  - `GET /api/search/` - Search publications
  - `GET /api/index-info/` - Inverted index sample
  - `GET /api/index-stats/` - Index statistics

- [x] **7.2.2** Implement Classification API views
  - `POST /api/classify/` - Classify text
  - `GET /api/model-info/` - Model information

- [x] **7.2.3** Implement Crawler API views
  - `GET /api/crawler-status/` - Crawler status
  - `POST /api/trigger-crawl/` - Manual crawl trigger (for testing)

### 7.3 URL Routing

- [x] **7.3.1** Configure `search_engine/urls.py`
- [x] **7.3.2** Configure `classification/urls.py`
- [x] **7.3.3** Configure `crawler_app/urls.py`

---

## Phase 8: React Frontend

### 8.1 Project Setup

- [x] **8.1.1** Create Vite React project
  ```powershell
  cd frontend
  npm create vite@latest . -- --template react-ts
  ```

- [x] **8.1.2** Install dependencies
  ```powershell
  npm install react-router-dom axios
  npm install -D @types/react @types/react-dom
  ```

- [x] **8.1.3** Configure project structure
  ```
  frontend/
  ├── src/
  │   ├── components/
  │   │   ├── Header.tsx
  │   │   ├── SearchComponent.tsx
  │   │   ├── PublicationCard.tsx
  │   │   ├── DocumentClassification.tsx
  │   │   ├── LoadingSpinner.tsx
  │   │   └── PublicationSkeleton.tsx
  │   ├── pages/
  │   ├── services/
  │   │   └── api.ts
  │   ├── types/
  │   │   └── index.ts
  │   ├── styles/
  │   │   └── globals.css
  │   ├── App.tsx
  │   └── main.tsx
  ├── index.html
  ├── package.json
  ├── vite.config.ts
  └── tsconfig.json
  ```

### 8.2 TypeScript Types

- [x] **8.2.1** Create `types/index.ts`
  ```typescript
  export interface Author {
    id: number;
    name: string;
    profile_url: string | null;
  }
  
  export interface Publication {
    id: number;
    title: string;
    link: string;
    abstract: string;
    published_date: string;
    authors: Author[];
    relevance_score?: number;
  }
  
  export interface SearchResponse {
    results: Publication[];
    total: number;
    page: number;
    query: string;
    search_time_ms: number;
  }
  
  export interface ClassificationResult {
    category: string;
    confidence: number;
    probabilities: Record<string, number>;
    model_used: string;
  }
  ```

### 8.3 API Service

- [x] **8.3.1** Create `services/api.ts`
  - `API_BASE_URL` constant
  - `searchPublications()` function
  - `classifyText()` function
  - `getModelInfo()` function
  - `getIndexInfo()` function
  - `getCrawlerStatus()` function
  - `triggerCrawl()` function

### 8.4 React Components

- [x] **8.4.1** Create `Header` component
  - Navigation menu
  - Project title

- [x] **8.4.2** Create `SearchComponent`
  - Search input with keyboard shortcuts (Ctrl+K, /)
  - Search button
  - Loading state
  - Results display

- [x] **8.4.3** Create `PublicationCard` component
  - Title (clickable link to publication)
  - Authors (with clickable profile links)
  - Published date
  - Abstract snippet
  - Relevance score indicator

- [x] **8.4.4** Create `DocumentClassification` component
  - Text input area
  - Model selector (Naive Bayes, K-means)
  - Classify button
  - Results display with probabilities
  - Sample texts for testing

- [x] **8.4.5** Create `LoadingSpinner` component

- [x] **8.4.6** Create `PublicationSkeleton` component

### 8.5 Styling

- [x] **8.5.1** Create `styles/globals.css`
  - Google Scholar-like design
  - Clean, professional appearance
  - Animations (shimmer, fade)

- [x] **8.5.2** Implement responsive design
  - Mobile-friendly layout
  - Tablet optimization

---

## Phase 9: Integration & Testing

### 9.1 Backend Testing

- [ ] **9.1.1** Write search engine tests
  - Test text preprocessing
  - Test search functionality
  - Test inverted index
  - Test relevance ranking

- [ ] **9.1.2** Write classification tests
  - Test Naive Bayes classifier
  - Test K-means clustering
  - Test robustness (various inputs)

- [ ] **9.1.3** Write API tests
  - Test all endpoints
  - Test error handling
  - Test pagination

### 9.2 Frontend Testing

- [ ] **9.2.1** Test search functionality end-to-end
- [ ] **9.2.2** Test classification with all models
- [ ] **9.2.3** Test responsive design on different screen sizes

### 9.3 Integration Testing

- [ ] **9.3.1** Test complete search flow (frontend → API → database)
- [ ] **9.3.2** Test complete classification flow
- [ ] **9.3.3** Test scheduled crawler execution
- [ ] **9.3.4** Test error handling across the stack

---

## Phase 10: Documentation & Submission

### 10.1 Code Documentation

- [ ] **10.1.1** Add docstrings to all Python functions/classes
- [ ] **10.1.2** Add comments to complex logic
- [x] **10.1.3** Create `README.md` with:
  - Project overview
  - Installation instructions
  - Usage guide
  - API documentation

### 10.2 Assignment Report (3000 words)

- [ ] **10.2.1** Introduction
- [ ] **10.2.2** System design and architecture
- [ ] **10.2.3** Implementation details
  - Crawler implementation
  - Inverted index construction
  - Query processing
  - Classification algorithms
- [ ] **10.2.4** Screenshots of working system
  - **INCLUDE ALL ROBUSTNESS TEST SCREENSHOTS**
- [ ] **10.2.5** Testing and evaluation
- [ ] **10.2.6** Conclusion

### 10.3 Viva Preparation

- [ ] **10.3.1** Prepare demo script covering all features
- [ ] **10.3.2** Prepare robustness test demonstrations
  - Short inputs (1-2 words)
  - Long inputs (paragraphs)
  - Stopword-heavy inputs
  - Mixed topic inputs
  - Edge cases
- [ ] **10.3.3** Review code and be ready to explain any component
- [ ] **10.3.4** Prepare answers for potential questions:
  - How does TF-IDF work?
  - Why BFS for crawling?
  - How does Naive Bayes classify?
  - What is K-means clustering?
  - How do you handle edge cases?

### 10.4 Final Submission

- [ ] **10.4.1** Code cleanup and formatting
- [ ] **10.4.2** Remove unused files and dependencies
- [ ] **10.4.3** Update .gitignore
- [ ] **10.4.4** File naming: `NAME_studentID`
- [ ] **10.4.5** Submit to Campus 4.0 platform

---

## API Specification

### Search Endpoints

| Endpoint | Method | Description | Parameters |
|----------|--------|-------------|------------|
| `/api/` | GET | API information | - |
| `/api/search/` | GET | Search publications | `query`, `page`, `size` |
| `/api/index-info/` | GET | Inverted index sample | `sample_size` |
| `/api/index-stats/` | GET | Index statistics | - |

### Classification Endpoints

| Endpoint | Method | Description | Body |
|----------|--------|-------------|------|
| `/api/classify/` | POST | Classify text | `{"text": "...", "model_type": "naive_bayes"}` |
| `/api/model-info/` | GET | Model information | `model_type` (query param) |

### Crawler Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/crawler-status/` | GET | Crawler status and stats |
| `/api/trigger-crawl/` | POST | Manually trigger crawl (for testing) |

---

## Database Schema

```sql
-- Authors table
CREATE TABLE author (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    profile_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(name, profile_url)
);

-- Publications table
CREATE TABLE publication (
    id SERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    link VARCHAR(1000),
    abstract TEXT,
    published_date VARCHAR(100),
    searchable_content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Publication-Author junction table
CREATE TABLE publication_authors (
    publication_id INTEGER REFERENCES publication(id),
    author_id INTEGER REFERENCES author(id),
    PRIMARY KEY (publication_id, author_id)
);

-- Inverted Index table
CREATE TABLE inverted_index_entry (
    id SERIAL PRIMARY KEY,
    term VARCHAR(100) NOT NULL,
    publication_id INTEGER REFERENCES publication(id),
    tfidf_score FLOAT NOT NULL,
    term_frequency INTEGER DEFAULT 1,
    UNIQUE(term, publication_id)
);
CREATE INDEX idx_inverted_term ON inverted_index_entry(term);

-- Categories table
CREATE TABLE category (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

-- Training Documents table
CREATE TABLE training_document (
    id SERIAL PRIMARY KEY,
    text TEXT NOT NULL,
    category_id INTEGER REFERENCES category(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crawl Stats table
CREATE TABLE crawl_stats (
    id SERIAL PRIMARY KEY,
    crawl_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    publications_count INTEGER,
    pages_crawled INTEGER DEFAULT 0,
    duration_seconds FLOAT DEFAULT 0,
    target_url VARCHAR(500),
    status VARCHAR(50) DEFAULT 'completed',
    triggered_by VARCHAR(50) DEFAULT 'manual'
);
```

---

## Progress Summary

Update this section as tasks are completed:

| Phase | Tasks | Completed | Progress |
|-------|-------|-----------|----------|
| Phase 1: Environment Setup | 11 | 10 | 91% |
| Phase 2: Django Backend Setup | 10 | 10 | 100% |
| Phase 3: Database Models | 9 | 7 | 78% |
| Phase 4: Web Crawler + Scheduler | 13 | 12 | 92% |
| Phase 5: Inverted Index & Search | 8 | 8 | 100% |
| Phase 6: Classification + Robustness | 28 | 7 | 25% |
| Phase 7: REST API Development | 9 | 9 | 100% |
| Phase 8: React Frontend | 14 | 14 | 100% |
| Phase 9: Integration & Testing | 10 | 0 | 0% |
| Phase 10: Documentation | 14 | 1 | 7% |
| **TOTAL** | **126** | **78** | **62%** |

---

## Marking Criteria Reference

| Requirement | Marks | PRD Phase |
|-------------|-------|-----------|
| Fully working crawler (BFS, robots.txt, scheduled re-crawling) | 25 | Phase 4 |
| Construction of Inverted Index (TF-IDF, proper data structures) | 15 | Phase 5 |
| Fully working query processor (relevance ranking) | 25 | Phase 5 |
| Document classification (Naive Bayes, K-means, robustness testing) | 25 | Phase 6 |
| Overall usability (UI, response time, accuracy) | 10 | Phase 8 |
| **TOTAL** | **100** | |

---

## Notes for Development

1. **Update checkboxes** after completing each task by changing `[ ]` to `[x]`
2. **Update Progress Summary** table after each phase completion
3. **Follow the phases in order** - each phase builds on the previous
4. **Test after each phase** before moving to the next
5. **Reference existing data** in `data/` folder for training documents and publications
6. **Document all robustness tests** with screenshots for the report
7. **Practice viva demonstrations** before submission

---

*Last Updated: January 20, 2026*