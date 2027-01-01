from django.conf import settings


def analytics(request):
    # Don't send requests to Matomo during development
    return {'analytics_enabled': not settings.DEBUG}
