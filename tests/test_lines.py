from http import HTTPStatus


def test_create_line(client, token):
    response = client.post('/lines/', json={'linename': 'Linha Teste'}, headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == HTTPStatus.CREATED
    assert response.json()['linename'] == 'Linha Teste'


def test_read_user_lines(client, token):
    response = client.get('/lines/', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == HTTPStatus.OK
    assert 'lines' in response.json()


def test_delete_line(client, token):
    # Primeiro cria
    response = client.post('/lines/', json={'linename': 'Linha Teste'}, headers={'Authorization': f'Bearer {token}'})
    line_id = response.json()['id']
    # Depois deleta
    delete_response = client.delete(f'/lines/{line_id}', headers={'Authorization': f'Bearer {token}'})
    assert delete_response.status_code == HTTPStatus.OK
    assert delete_response.json()['message'] == 'Line deleted'
