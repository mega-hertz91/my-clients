'use client';

import type { User } from 'next-auth';
import { useEffect, useState } from 'react';

export const LocationsBoardWidget = ({ user }: { user: User}) => {

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Локации</h2>
        <p className="text-sm text-muted-foreground">
          Управляйте своими локациями и настройками. {user.username ? `Вы вошли как ${user.username}` : 'Вы вошли как пользователь без имени'}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-4">
        {/* Здесь будет список локаций */}
      </div>
    </div>
  );
}
