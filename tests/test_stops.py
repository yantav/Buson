from http import HTTPStatus


def test_create_stop(client, token, created_line):
    response = client.post(
        '/stops/',
        json={'stopname': 'Ponto Central', 'line_id': created_line['id']},
        headers={'Authorization': f'Bearer {token}'},
    )
    assert response.status_code == HTTPStatus.CREATED
    assert response.json()['stopname'] == 'Ponto Central'
    assert response.json()['line_id'] == created_line['id']


def test_read_stops(client, token, created_line):
    # Cria um stop
    client.post(
        '/stops/',
        json={'stopname': 'Ponto Norte', 'line_id': created_line['id']},
        headers={'Authorization': f'Bearer {token}'},
    )
    # Faz a leitura
    response = client.get(f'/stops/{created_line["id"]}', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == HTTPStatus.OK
    assert 'stops' in response.json()


def test_delete_stop(client, token, created_line):
    # Cria o stop
    response = client.post(
        '/stops/',
        json={'stopname': 'Ponto Leste', 'line_id': created_line['id']},
        headers={'Authorization': f'Bearer {token}'},
    )
    stop_id = response.json()['id']
    # Deleta o stop
    delete_response = client.delete(f'/stops/{stop_id}', headers={'Authorization': f'Bearer {token}'})
    assert delete_response.status_code == HTTPStatus.OK
    assert delete_response.json()['message'] == 'Stop deleted'
