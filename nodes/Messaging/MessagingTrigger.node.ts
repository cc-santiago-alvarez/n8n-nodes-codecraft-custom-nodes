import {
	ITriggerFunctions,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

import WebSocket from 'ws'; // si usas WS
// o axios si usas long polling

export class MessagingTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Messaging OnMessage Trigger',
		name: 'messagingOnMessage',
		icon: 'file:messaging.svg',
		group: ['trigger'],
		version: 1,
		description: 'Dispara eventos cuando llega un mensaje nuevo',
		defaults: {
			name: 'OnMessage',
		},
		inputs: [],
		outputs: ['main'],
		credentials: [
			{
				name: 'messagingApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Mode',
				name: 'mode',
				type: 'options',
				default: 'websocket',
				options: [
					{ name: 'WebSocket', value: 'websocket' },
					{ name: 'Long Polling', value: 'polling' },
				],
			},
		],
	};

	/**
	 * Este método se ejecuta cuando se activa el workflow
	 */
	async trigger(this: ITriggerFunctions) {

		const credentials = await this.getCredentials('messagingApi');
		const mode = this.getNodeParameter('mode');

		const emitMessage = (msg: any) => {
			this.emit([
				[
					{
						json: msg,
					},
				],
			]);
		};

		// ------------- 1. WebSocket mode -----------------
		if (mode === 'websocket') {
			const ws = new WebSocket(`${credentials.wsUrl}?token=${credentials.apiKey}`);

			ws.on('open', () => {
				console.log('Connected to WS');
			});

			ws.on('message', (data) => {
				try {
					const parsed = JSON.parse(data.toString());
					emitMessage(parsed);
				} catch (e) {
					console.error('Invalid WS message', e);
				}
			});

			ws.on('error', (err) => {
				console.error('WS error', err);
			});

			// cerrar cuando workflow se desactiva
			return {
				closeFunction: () => ws.close(),
			};
		}

		// ------------- 2. Long Polling Mode ---------------
		if (mode === 'polling') {
			let shouldRun = true;

			async function poll() {
				while (shouldRun) {
					try {
						const response = await fetch(`${credentials.apiUrl}/messages?token=${credentials.apiKey}`);
						const msgs = await response.json();

						msgs.forEach((m: any) => emitMessage(m));
					} catch (err) {
						console.error('Polling error:', err);
					}

					await new Promise((r) => setTimeout(r, 2000));
				}
			}

			poll();

			return {
				closeFunction: () => {
					shouldRun = false;
				},
			};
		}
	}
}
