import { getAvatarColor, getInitials } from '../../utils/helpers';

const Avatar = ({ user, size = 'md', className = '' }) => {
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl',
  };

  const bgColor = getAvatarColor(user?.name || '');
  const initials = getInitials(user?.name);

  if (user?.avatar) {
    return (
      <img
        src={user.avatar.startsWith('http') ? user.avatar : user.avatar}
        alt={user.name}
        className={`${sizes[size]} rounded-full object-cover ring-2 ring-white ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} ${bgColor} rounded-full flex items-center justify-center text-white font-semibold ring-2 ring-white flex-shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
};

export default Avatar;
