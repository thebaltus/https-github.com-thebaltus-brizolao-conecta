# Brizolão Conecta

Mural digital de comunicação entre escola, pais e alunos, desenvolvido como parte do projeto de extensão da disciplina **Sistemas de Informação e Sociedade**, aplicado ao Colégio Brizolão Asa Branca (Nova Iguaçu, RJ).

## Sobre o projeto

O aplicativo propõe uma solução simples para centralizar avisos escolares — acadêmicos, administrativos e de eventos — em um único lugar, reduzindo a dependência de grupos informais de mensagens, bilhetes impressos e comunicados dispersos, problema identificado durante as atividades de escuta com a comunidade escolar.

## Funcionalidades

- **Mural de avisos**: comunicados organizados por categoria (Acadêmico, Administrativo, Evento).
- **Filtros por categoria** para facilitar a busca de informações relevantes.
- **Publicação de avisos** disponível para o perfil Professor/Coordenação.
- **Controle de leitura**: avisos não lidos são destacados até serem abertos.
- **Agenda de próximos eventos**, gerada automaticamente a partir dos avisos com data futura.
- **Dois perfis de acesso** (demonstrativos, sem autenticação real): Pai/Responsável e Professor/Coordenação.

## Tecnologias

- HTML5
- CSS3 (sem frameworks)
- JavaScript puro (Vanilla JS)
- `localStorage` para persistência de dados no navegador (protótipo sem backend)

## Como executar

Não é necessário nenhum processo de build ou instalação de dependências.

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/brizolao-conecta.git
   ```
2. Abra o arquivo `index.html` diretamente no navegador, ou sirva a pasta com um servidor local, por exemplo:
   ```bash
   npx serve .
   ```

## Estrutura do projeto

```
brizolao-conecta/
├── index.html      # Estrutura da página
├── style.css        # Estilos visuais (tema mural/quadro-negro)
├── script.js        # Lógica de dados, filtros e interações
└── README.md
```

## Possíveis próximos passos

- Autenticação real de usuários por perfil (aluno, responsável, professor, administração).
- Backend com banco de dados para persistência multiusuário.
- Notificações push para novos avisos.
- Upload de anexos (circulares, boletins, comunicados em PDF).

## Autoria

Projeto de extensão desenvolvido a partir das atividades de escuta com gestores, professores, colaboradores administrativos, pais e alunos do Colégio Brizolão Asa Branca.
