// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/DocumentRegistry.sol";

/// @title Script de despliegue para DocumentRegistry
/// @notice Despliega el contrato en la red local (Anvil)
contract DeployDocumentRegistry is Script {
    function run() external {
        // 1️ - Inicia la transmisión de transacciones
        vm.startBroadcast();

        // 2️ - Despliega el contrato
        DocumentRegistry registry = new DocumentRegistry();

        // 3️ - Loggea la dirección del contrato desplegado
        console.log("DocumentRegistry deployed at:", address(registry));

        // 4️ - Finaliza la transmisión
        vm.stopBroadcast();
    }
}