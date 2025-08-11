import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/auth';
import { getUser, updateUser, deleteUser } from '@/hooks/user';
import type { UserPublic, UserUpdate } from '@/types/userType';
import { useNavigate } from 'react-router-dom'; 
import { Loader2, User as UserIcon, Mail, Lock, Trash2, Save } from 'lucide-react';
import { AxiosError } from 'axios';

export const UserAccount: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [userData, setUserData] = useState<UserPublic | null>(null);
  const [formData, setFormData] = useState<UserUpdate>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Função auxiliar para parsear erros do FastAPI (especialmente 422)
  const parseFastAPIError = (err: any): string => {
    if (err instanceof AxiosError && err.response && err.response.status === 422) {
      const detail = err.response.data?.detail;
      if (Array.isArray(detail)) {
        // Se 'detail' for um array de objetos de erro (padrão do FastAPI para 422)
        return detail.map((d: any) => `${d.loc.join('.')} - ${d.msg}`).join('; ');
      } else if (typeof detail === 'string') {
        // Se 'detail' for uma string simples
        return detail;
      }
    }
    // Fallback para outros tipos de erro ou mensagens genéricas
    return err.response?.data?.detail || err.message || 'Ocorreu um erro desconhecido.';
  };

  // Efeito para carregar os dados do usuário ao montar o componente
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user?.id) { // Garante que temos um id no usuário para buscar
        setLoading(false);
        setError("Usuário não autenticado. Por favor, faça o login");
        return;
      }
      try {
        setLoading(true);
        const data = await getUser(); 
        setUserData(data);
        setFormData({ username: data.username, email: data.email, password: '' }); // Preenche o formulário com dados atuais
      } catch (err: any) {
        console.error("Erro ao carregar dados do usuário:", err);
        setError(err.response?.data?.detail || "Erro ao carregar dados do usuário.");
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [user]); // Depende do usuário, recarrega se mudar

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!userData?.id) {
      setError("ID do usuário não disponível para atualização.");
      return;
    }
    setSaving(true);

    // Filtra formData para remover strings vazias ou nulas para campos opcionais
    const dataToSend: UserUpdate = {};
    if (formData.username !== undefined && formData.username !== '') {
      dataToSend.username = formData.username;
    }
    if (formData.email !== undefined && formData.email !== '') {
      dataToSend.email = formData.email;
    }
    // A senha só é enviada se não estiver vazia
    if (formData.password !== undefined && formData.password !== '') {
      dataToSend.password = formData.password;
    }

    try {
      // const userIdString = typeof userData.id === 'number' ? userData.id : userData.id;
      const updatedUser = await updateUser(userData.id, dataToSend);
      setUserData(updatedUser); // Atualiza o estado local com os novos dados
      setSuccess("Dados atualizados com sucesso!");
      setFormData(prev => ({ ...prev, password: '' })); // Limpa o campo de senha após sucesso
    } catch (err: any) {
      console.error("Erro ao atualizar usuário:", err);
      setError(parseFastAPIError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!userData?.id) {
      setError("ID do usuário não disponível para exclusão.");
      return;
    }
    if (!window.confirm("Tem certeza que deseja DELETAR sua conta? Esta ação é irreversível.")) {
      return; // Cancela se o usuário não confirmar
    }
    setDeleting(true);
    try {
      await deleteUser(userData.id);
      logout(); // Faz logout do usuário após a exclusão
      navigate('/'); // Redireciona para a página inicial
      setSuccess("Conta deletada com sucesso! Redirecionando...");
    } catch (err: any) {
      console.error("Erro ao deletar usuário:", err);
      setError(err.response?.data?.detail || "Erro ao deletar conta.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-100px)]">
        <Loader2 className="animate-spin w-8 h-8 text-blue-500" />
        <p className="ml-2 text-gray-600">Carregando dados da conta...</p>
      </div>
    );
  }

  if (error && !userData) { // Se houver erro e nenhum dado carregado
    return (
      <div className="text-center p-8">
        <p className="text-red-500 text-lg">{error}</p>
        <p className="text-gray-600 mt-2">Por favor, tente novamente mais tarde.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">Minha Conta</h2>

      {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-6" role="alert">
        <strong className="font-bold">Sucesso!</strong>
        <span className="block sm:inline"> {success}</span>
      </div>}
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">
        <strong className="font-bold">Erro!</strong>
        <span className="block sm:inline"> {error}</span>
      </div>}

      <form onSubmit={handleUpdate} className="space-y-6">
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">Nome de Usuário</label>
          <div className="relative">
            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username || ''}
              onChange={handleChange}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email || ''}
              onChange={handleChange}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Nova Senha (deixe em branco para não alterar)</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password || ''}
              onChange={handleChange}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="********"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-300 shadow-md flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={saving}
        >
          {saving ? (
            <>
              <Loader2 className="animate-spin w-5 h-5 mr-2" /> Salvando...
            </>
          ) : (
            <>
              <Save className="w-5 h-5 mr-2" /> Salvar Alterações
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-gray-200">
        <h3 className="text-xl font-semibold text-red-700 mb-4">Excluir Conta</h3>
        <p className="text-gray-600 mb-4">
          Esta ação é irreversível. Todos os seus dados serão permanentemente removidos.
        </p>
        <button
          onClick={handleDelete}
          className="w-full bg-red-600 text-white p-3 rounded-lg font-semibold hover:bg-red-700 transition-colors duration-300 shadow-md flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={deleting}
        >
          {deleting ? (
            <>
              <Loader2 className="animate-spin w-5 h-5 mr-2" /> Deletando...
            </>
          ) : (
            <>
              <Trash2 className="w-5 h-5 mr-2" /> Deletar Conta
            </>
          )}
        </button>
      </div>
    </div>
  );
};
