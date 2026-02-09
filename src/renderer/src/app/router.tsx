import { InnerApp } from '@renderer/pages/InnerApp';
import { createHashRouter } from 'react-router-dom';

export const router = createHashRouter([
  {
    path: '/',
    // element: <Demo />,
    element: <InnerApp />,
    // element: <CV />,
  },
  // Здесь можно добавить дополнительные маршруты
]);
