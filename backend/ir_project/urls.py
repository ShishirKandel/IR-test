"""
URL configuration for ir_project.

API Endpoints:
- /admin/ - Django admin
- /api/ - REST API (search, classification, crawler)
"""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('search_engine.urls')),
    path('api/', include('classification.urls')),
    path('api/', include('crawler_app.urls')),
]
