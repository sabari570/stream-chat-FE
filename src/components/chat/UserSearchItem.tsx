import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateConversation } from '../../hooks/useCreateConversation';

interface User {
    id: string;
    username: string;
}

interface Props {
    user: User;
}

const UserSearchItem: React.FC<Props> = ({ user }) => {
    const navigate = useNavigate();
    const createConversation = useCreateConversation({
        onSuccess: (data) => {
            navigate(`/chat/${data.conversation.id}`, {
                state: { participant: user },
            });
        },
    });

    const handleClick = async () => {
        if (createConversation.isPending) return;
        createConversation.mutate(Number.parseInt(user.id));
    };

    return (
        <div
            onClick={handleClick}
            className="cursor-pointer border-b border-border p-3 transition hover:bg-muted/80"
        >
            <p className="font-medium text-card-foreground">{user.username}</p>
        </div>
    );
};

export default UserSearchItem;
