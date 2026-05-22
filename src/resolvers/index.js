import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

resolver.define('getIssueDetails', async (req) => {
  const issueKey = req.context.extension.issue.key;
  const response = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=priority,issuetype,assignee,created`);
  const data = await response.json();
  return {
    priority: data.fields.priority?.name || 'None',
    issueType: data.fields.issuetype?.name || 'Unknown',
    assignee: data.fields.assignee?.displayName || 'Unassigned',
    created: data.fields.created || null,
  };
});

export const handler = resolver.getDefinitions();

const getRiskLevel = (priorityName) => {
  if (['Highest', 'Critical'].includes(priorityName)) {
    return { label: 'High Risk', statusValue: 'removed' };
  }
  if (priorityName === 'High') {
    return { label: 'Medium Risk', statusValue: 'moved' };
  }
  return { label: 'Low Risk', statusValue: 'success' };
};

export const dynamicPropertiesHandler = async (payload) => {
  const issueKey = payload.extension.issue.key;
  const response = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=priority`);
  const data = await response.json();
  const priorityName = data.fields.priority?.name || 'Medium';
  const { label, statusValue } = getRiskLevel(priorityName);
  return {
    label,
    status: {
      type: 'lozenge',
      value: { label, type: statusValue },
    },
  };
};
