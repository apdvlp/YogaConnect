import os
from pathlib import Path
from django.contrib import admin
from django.urls import path, re_path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
from django.http import HttpResponse

ADMIN_DIST_DIR = settings.BASE_DIR / 'admin_dist'

def serve_react_admin_spa(request, subpath=''):
    if subpath:
        file_path = ADMIN_DIST_DIR / subpath
        if file_path.is_file():
            return serve(request, subpath, document_root=ADMIN_DIST_DIR)
    index_file = ADMIN_DIST_DIR / 'index.html'
    if index_file.exists():
        with open(index_file, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read(), content_type='text/html')
    return HttpResponse(
        "<h3>Admin Portal is initializing. Please build or refresh in a moment.</h3>",
        status=200,
        content_type='text/html'
    )

urlpatterns = [
    # Dedicated internal Django admin accessible at /django-admin/
    path('django-admin/', admin.site.urls),
    path('api/', include('api.urls')),

    # React Admin SPA Assets:
    re_path(r'^admin/assets/(?P<path>.*)$', serve, {'document_root': ADMIN_DIST_DIR / 'assets'}),
    re_path(r'^assets/(?P<path>.*)$', serve, {'document_root': ADMIN_DIST_DIR / 'assets'}),

    # React Admin SPA Application for /admin, /admin/, and /admin/*:
    path('admin', serve_react_admin_spa),
    path('admin/', serve_react_admin_spa),
    re_path(r'^admin/(?P<subpath>.*)$', serve_react_admin_spa),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
