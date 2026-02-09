import { Box, Button, IconButton, Toolbar, Typography } from '@mui/material';
import styled from 'styled-components';

export const StyledToolbar = styled(Toolbar)`
  gap: 8px;
`;

export const MobileMenuButton = styled(IconButton)`
  display: none;

  @media (max-width: 959px) {
    display: flex;
  }
`;

export const AppTitleContainer = styled(Box)`
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
  flex: 1;
`;

export const AppTitle = styled(Typography)`
  flex: 0 0 auto;
`;

export const ActiveDatasetName = styled(Typography)`
  min-width: 0;
  max-width: 160px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (min-width: 600px) {
    max-width: 260px;
  }

  @media (min-width: 960px) {
    max-width: 400px;
  }
`;

export const AddButton = styled(Button)`
  margin-right: 8px;
`;

// export const MainLayout = styled(Box)`
//   display: flex;
//   z-index: 10000;
// `;

// export const MainContent = styled(Box)`
//   flex-grow: 1;
//   min-height: 100vh;
// `;

// export const DropZoneContainer = styled(Box)`
//   margin: 24px 0;
// `;
