import json
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import JSONParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([JSONParser])
def local_backup(request):
    if request.method == 'GET':
        return Response({'snapshot': request.user.local_backup}, headers={'Cache-Control': 'no-store'})
    data = request.data
    if not isinstance(data, dict) or set(data) != {'cart', 'orders', 'favs', 'addrs', 'profile'}:
        return Response(status=400)
    if len(json.dumps(data)) > 512000:
        return Response(status=413)
    request.user.local_backup = data
    request.user.save(update_fields=['local_backup'])
    return Response({'saved': True})
