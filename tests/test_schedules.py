from http import HTTPStatus


def test_create_schedule(client, token, created_line):
    response = client.post(
        '/schedules/',
        json={'time': '08:30:00', 'line_id': created_line['id']},
        headers={'Authorization': f'Bearer {token}'},
    )
    assert response.status_code == HTTPStatus.CREATED
    assert response.json()['time'] == '08:30:00'
    assert response.json()['line_id'] == created_line['id']


def test_read_schedules(client, token, created_line):
    # Cria um schedule
    client.post(
        '/schedules/',
        json={'time': '12:00:00', 'line_id': created_line['id']},
        headers={'Authorization': f'Bearer {token}'},
    )
    # Faz a leitura
    response = client.get(f'/schedules/{created_line["id"]}', headers={'Authorization': f'Bearer {token}'})
    assert response.status_code == HTTPStatus.OK
    assert 'schedules' in response.json()


def test_delete_schedule(client, token, created_line):
    # Cria o schedule
    response = client.post(
        '/schedules/',
        json={'time': '15:45:00', 'line_id': created_line['id']},
        headers={'Authorization': f'Bearer {token}'},
    )
    schedule_id = response.json()['id']
    # Deleta o schedule
    delete_response = client.delete(f'/schedules/{schedule_id}', headers={'Authorization': f'Bearer {token}'})
    assert delete_response.status_code == HTTPStatus.OK
    assert delete_response.json()['message'] == 'Schedule deleted'
