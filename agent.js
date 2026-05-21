import dotenv from "dotenv";
dotenv.config();
import { AgentMode } from '@hashgraph/hedera-agent-kit';
import {
  coreTransactionQueryPluginToolNames,
  coreTransactionQueryPlugin,
  coreAccountQueryPluginToolNames,
  coreAccountQueryPlugin,
  coreAccountPluginToolNames,
  coreAccountPlugin,
  coreMiscQueriesPluginsToolNames,
  coreMiscQueriesPlugin,
  coreEVMPluginToolNames,
  coreEVMPlugin,
  coreEVMQueryPluginToolNames,
  coreEVMQueryPlugin,
  coreTokenPluginToolNames,
  coreTokenPlugin,
  coreTokenQueryPluginToolNames,
  coreTokenQueryPlugin,
  coreConsensusPluginToolNames,
  coreConsensusPlugin,
  coreConsensusQueryPluginToolNames,
  coreConsensusQueryPlugin,
} from '@hashgraph/hedera-agent-kit/plugins';
import {
  HederaAIToolkit,
} from '@hashgraph/hedera-agent-kit-ai-sdk';
import { Client, PrivateKey, Transaction } from '@hiero-ledger/sdk';
import prompts from 'prompts';
import { createAnthropic } from '@ai-sdk/anthropic';
import { generateText, stepCountIs, wrapLanguageModel } from 'ai';

async function bootstrap() {
  const operatorAccountId = process.env.HEDERA_ACCOUNT_ID || "";
  const operatorPrivateKey = process.env.HEDERA_PRIVATE_KEY || "";

  function getHederaClient() {
    const network = process.env.HEDERA_NETWORK || "testnet";
    if (network === "mainnet") return Client.forMainnet();
    if (network === "previewnet") return Client.forPreviewnet();
    return Client.forTestnet();
  }

  const client = getHederaClient().setOperator(
    operatorAccountId,
    PrivateKey.fromString(operatorPrivateKey),
  );

  // Available tools
  const { GET_TRANSACTION_RECORD_QUERY_TOOL } = coreTransactionQueryPluginToolNames;
  const {
    GET_ACCOUNT_QUERY_TOOL,
    GET_ACCOUNT_TOKEN_BALANCES_QUERY_TOOL,
    GET_HBAR_BALANCE_QUERY_TOOL,
  } = coreAccountQueryPluginToolNames;
  const {
    TRANSFER_HBAR_TOOL,
    CREATE_ACCOUNT_TOOL,
    DELETE_ACCOUNT_TOOL,
    UPDATE_ACCOUNT_TOOL,
    SIGN_SCHEDULE_TRANSACTION_TOOL,
    SCHEDULE_DELETE_TOOL,
    APPROVE_HBAR_ALLOWANCE_TOOL,
    TRANSFER_HBAR_WITH_ALLOWANCE_TOOL,
  } = coreAccountPluginToolNames;
  const { GET_EXCHANGE_RATE_TOOL } = coreMiscQueriesPluginsToolNames;
  const {
    TRANSFER_ERC721_TOOL,
    MINT_ERC721_TOOL,
    CREATE_ERC20_TOOL,
    TRANSFER_ERC20_TOOL,
    CREATE_ERC721_TOOL,
  } = coreEVMPluginToolNames;
  const { GET_CONTRACT_INFO_QUERY_TOOL } = coreEVMQueryPluginToolNames;
  const {
    CREATE_FUNGIBLE_TOKEN_TOOL,
    CREATE_NON_FUNGIBLE_TOKEN_TOOL,
    AIRDROP_FUNGIBLE_TOKEN_TOOL,
    MINT_FUNGIBLE_TOKEN_TOOL,
    MINT_NON_FUNGIBLE_TOKEN_TOOL,
    UPDATE_TOKEN_TOOL,
    DISSOCIATE_TOKEN_TOOL,
    ASSOCIATE_TOKEN_TOOL,
  } = coreTokenPluginToolNames;
  const { GET_TOKEN_INFO_QUERY_TOOL, GET_PENDING_AIRDROP_TOOL } = coreTokenQueryPluginToolNames;
  const { CREATE_TOPIC_TOOL, SUBMIT_TOPIC_MESSAGE_TOOL, DELETE_TOPIC_TOOL, UPDATE_TOPIC_TOOL } =
    coreConsensusPluginToolNames;
  const { GET_TOPIC_MESSAGES_QUERY_TOOL, GET_TOPIC_INFO_QUERY_TOOL } = coreConsensusQueryPluginToolNames;

  const anthropic = createAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || "",
  });



  // Prepare Hedera toolkit with selected plugins and tools
  const hederaAgentToolkit = new HederaAIToolkit({
    client: client,
    configuration: {
      plugins: [
        coreTransactionQueryPlugin,
        coreAccountQueryPlugin,
        coreAccountPlugin,
        coreMiscQueriesPlugin,
        coreEVMPlugin,
        coreEVMQueryPlugin,
        coreTokenPlugin,
        coreTokenQueryPlugin,
        coreConsensusPlugin,
        coreConsensusQueryPlugin,
      ],
      tools: [
        // Core tools
        GET_TRANSACTION_RECORD_QUERY_TOOL,
        GET_HBAR_BALANCE_QUERY_TOOL,
        GET_ACCOUNT_QUERY_TOOL,
        GET_ACCOUNT_TOKEN_BALANCES_QUERY_TOOL,
        TRANSFER_HBAR_TOOL,
        CREATE_ACCOUNT_TOOL,
        DELETE_ACCOUNT_TOOL,
        UPDATE_ACCOUNT_TOOL,
        SIGN_SCHEDULE_TRANSACTION_TOOL,
        APPROVE_HBAR_ALLOWANCE_TOOL,
        SCHEDULE_DELETE_TOOL,
        TRANSFER_HBAR_WITH_ALLOWANCE_TOOL,
        GET_EXCHANGE_RATE_TOOL,
        TRANSFER_ERC721_TOOL,
        MINT_ERC721_TOOL,
        CREATE_ERC20_TOOL,
        TRANSFER_ERC20_TOOL,
        CREATE_ERC721_TOOL,
        GET_CONTRACT_INFO_QUERY_TOOL,
        CREATE_FUNGIBLE_TOKEN_TOOL,
        CREATE_NON_FUNGIBLE_TOKEN_TOOL,
        AIRDROP_FUNGIBLE_TOKEN_TOOL,
        MINT_FUNGIBLE_TOKEN_TOOL,
        MINT_NON_FUNGIBLE_TOKEN_TOOL,
        ASSOCIATE_TOKEN_TOOL,
        UPDATE_TOKEN_TOOL,
        DISSOCIATE_TOKEN_TOOL,
        GET_TOKEN_INFO_QUERY_TOOL,
        GET_PENDING_AIRDROP_TOOL,
        CREATE_TOPIC_TOOL,
        SUBMIT_TOPIC_MESSAGE_TOOL,
        DELETE_TOPIC_TOOL,
        UPDATE_TOPIC_TOOL,
        GET_TOPIC_MESSAGES_QUERY_TOOL,
        GET_TOPIC_INFO_QUERY_TOOL,
      ], // If empty, load all tools from the selected plugins
      context: {
        mode: AgentMode.AUTONOMOUS,
        accountId: operatorAccountId,
      },
    },
  });

  const model = wrapLanguageModel({
    model: anthropic('claude-sonnet-4-5'),
    middleware: hederaAgentToolkit.middleware(),
  });

  console.log('--- Hedera Agent Kit is ready! ---');

  // Chat memory: conversation history
  const conversationHistory = [];

  while (true) {
    const { userInput } = await prompts({
      type: 'text',
      name: 'userInput',
      message: 'You: ',
    });

    // Handle early termination
    if (!userInput || ['exit', 'quit'].includes(userInput.trim().toLowerCase())) {
      console.log('Goodbye!');
      break;
    }

    // Add a user message to the history
    conversationHistory.push({ role: 'user', content: userInput });

    try {
      const response = await generateText({
        model,
        messages: conversationHistory,
        tools: hederaAgentToolkit.getTools(),
        stopWhen: stepCountIs(2),
      });

      let assistantResponse = response.text;


      // Add AI response to history
      conversationHistory.push({ role: 'assistant', content: assistantResponse });

      // Print the AI's answer
      console.log("AI: " + assistantResponse);
    } catch (err) {
      console.error('Error:', err);
    }
  }
}

await bootstrap();
