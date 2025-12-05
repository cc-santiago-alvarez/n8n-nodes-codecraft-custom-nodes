import { ICredentialType, NodePropertyTypes } from 'n8n-workflow';

export class MessagingApi implements ICredentialType {
	name = 'messagingApi';
	displayName = 'Messaging API';
	properties = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string' as NodePropertyTypes,
			default: '',
		},
		{
			displayName: 'API URL',
			name: 'apiUrl',
			type: 'string' as NodePropertyTypes,
			default: 'https://your-api.com',
		},
		{
			displayName: 'WebSocket URL',
			name: 'wsUrl',
			type: 'string' as NodePropertyTypes,
			default: 'wss://your-api.com/ws',
		}
	];
}
