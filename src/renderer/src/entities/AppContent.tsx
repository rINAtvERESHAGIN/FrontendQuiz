import { Box, Container, Toolbar } from '@mui/material';
import { DropZone } from '../features/DropZone';
import { DatasetSidebar } from './DatasetSidebar';
import { DatasetView } from './DatasetView';
import styled from '@emotion/styled';

interface AppContentProps {
  sidebarOpen: boolean;
  activeIndex: number | null;
  onSidebarClose: () => void;
  onFiles: (files: File[]) => void;
}
const MainLayout = styled(Box)`
  display: flex;
  z-index: 10000;
  width: 100%;
`;

const DropZoneContainer = styled(Box)`
  margin: 24px 0;
`;

const MainContent = styled(Box)`
  flex-grow: 1;
  min-height: 100vh;
`;

export function AppContent({
  sidebarOpen,
  activeIndex,
  onSidebarClose,
  onFiles,
}: AppContentProps) {
  return (
    <MainLayout>
      <DatasetSidebar open={sidebarOpen} onClose={onSidebarClose} />
      <MainContent>
        <Toolbar />

        <Container maxWidth='lg' style={{ marginTop: 16, marginBottom: 16 }}>
          {activeIndex === null && (
            <DropZoneContainer>
              <DropZone onFiles={onFiles} />
            </DropZoneContainer>
          )}
          {activeIndex !== null && <DatasetView index={activeIndex} />}
        </Container>
      </MainContent>
    </MainLayout>
  );
}
