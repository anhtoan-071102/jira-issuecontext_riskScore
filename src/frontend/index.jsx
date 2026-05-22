import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Box, Inline, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const Field = ({ label, value }) => (
  <Inline space="space.100">
    <Text weight="bold">{label}:</Text>
    <Text>{value}</Text>
  </Inline>
);

const formatDate = (isoString) => {
  if (!isoString) return 'N/A';
  return new Date(isoString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const App = () => {
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getIssueDetails')
      .then(setIssue)
      .catch(() => setError('Failed to load issue details.'));
  }, []);

  if (error) return <Text color="color.text.danger">{error}</Text>;
  if (!issue) return <Text>Loading...</Text>;

  return (
    <Box padding="space.200">
      <Stack space="space.100">
        <Field label="Priority" value={issue.priority} />
        <Field label="Issue Type" value={issue.issueType} />
        <Field label="Assignee" value={issue.assignee} />
        <Field label="Created" value={formatDate(issue.created)} />
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
