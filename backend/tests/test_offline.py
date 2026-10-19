import uuid

from flask_jwt_extended import verify_jwt_in_request
from app.models import Procedimento
from app.offline import salvar_evento

def test_salvar_evento_sem_evento_id(app, test_user):
    with app.test_request_context():
        proc = Procedimento(tipo="dism", resultado="sucesso", usuario_id=test_user.id)
        dados = {'tipo': 'dism', 'resultado': 'sucesso'}
        
        response, status = salvar_evento(proc, dados, recurso='procedimento')
        assert status == 201

def test_salvar_evento_uuid_invalido(app, test_user, auth_header):
    with app.test_request_context(headers=auth_header):
        proc = Procedimento(tipo="dism", resultado="sucesso", usuario_id=test_user.id)
        dados = {'evento_id': 'id-nao-uuid'}
        
        response, status = salvar_evento(proc, dados, recurso='procedimento')
        assert status == 400
        assert 'UUID' in response.get_json()['erro']

def test_salvar_evento_idempotencia(app, test_user, auth_header):
    event_uuid = str(uuid.uuid4())
    dados = {'evento_id': event_uuid, 'tipo': 'dism', 'resultado': 'sucesso'}

    with app.test_request_context(headers=auth_header):
        # força a leitura do header JWT para que o get funcione
        verify_jwt_in_request()
        
        # Primeira requisição: Criado (201)
        proc1 = Procedimento(tipo="dism", resultado="sucesso", usuario_id=test_user.id)
        res1, status1 = salvar_evento(proc1, dados, recurso='procedimento')
        assert status1 == 201

        # Segunda requisição idêntica: Reutilizado / Idempotente (200)
        proc2 = Procedimento(tipo="dism", resultado="sucesso", usuario_id=test_user.id)
        res2, status2 = salvar_evento(proc2, dados, recurso='procedimento')
        assert status2 == 200