// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { ECDSA } from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import { MessageHashUtils } from "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

/// @title Document Registry
/// @notice Permite registrar y verificar la autenticidad de documentos mediante sus hashes
contract DocumentRegistry {

    using ECDSA for bytes32;
    using MessageHashUtils for bytes32;

    // Estructura que representa un documento
    struct Document {
        bytes32 hash;        // Hash del documento (identificador único)
        uint256 timestamp;   // Fecha de registro
        address signer;      // Dirección del firmante
        bytes signature;     // Firma digital del hash
    }

    // Mapping que relaciona el hash del documento con su información
    mapping(bytes32 => Document) private documents;

    // Array para mantener el orden de los hashes (para iterar más tarde)
    bytes32[] private documentHashes;

    // Evento emitido cuando se almacena un documento
    event DocumentStored(bytes32 indexed hash, address indexed signer, uint256 timestamp, bytes signature);

    modifier documentNotExists(bytes32 _hash) {
        _documentNotExists(_hash);
        _;
    }

    function _documentNotExists(bytes32 _hash) internal view {
        require(documents[_hash].signer == address(0), "Document already exists");
    }

    modifier documentExists(bytes32 _hash) {
        _documentExists(_hash);
        _;
    }

    function _documentExists(bytes32 _hash) internal view {
        require(documents[_hash].signer != address(0), "Document does not exist");
    }

    /// @notice Almacena un documento nuevo en la blockchain
    function storeDocumentHash(bytes32 _hash, uint256 _timestamp, bytes memory _signature, address _signer) external documentNotExists(_hash) {
        documents[_hash] = Document({hash: _hash, timestamp: _timestamp, signer: _signer, signature: _signature});
        documentHashes.push(_hash);
        emit DocumentStored(_hash, _signer, _timestamp, _signature);
    }

    /// @notice Verifica que la firma corresponda al hash y firmante
    function verifyDocument(bytes32 _hash, address _signer, bytes memory _signature) external view documentExists(_hash) returns (bool) {
        // Prefijo estándar usado por Ethereum al firmar mensajes
        bytes32 ethSignedMessageHash = _hash.toEthSignedMessageHash();
        // Recuperar dirección que generó la firma
        address recoveredSigner = ethSignedMessageHash.recover(_signature);
        // Comparamos con el firmante esperado
        return recoveredSigner == _signer;
    }

    /// @notice Obtiene la información de un documento registrado
    function getDocumentInfo(bytes32 _hash) external view documentExists(_hash) returns (Document memory) {
        return documents[_hash];
    }

    /// @notice Verifica si un documento existe
    function isDocumentStored(bytes32 _hash) external view returns (bool) {
        return documents[_hash].signer != address(0);
    }

    /// @notice Contar documentos almacenados
    function getDocumentCount() external view returns (uint256) {
        return documentHashes.length;
    }

    /// @notice Obtiene el hash del documento en la posición dada
    function getDocumentHashByIndex(uint256 _index) external view returns (bytes32) {
        require(_index < documentHashes.length, "Index out of range");
        return documentHashes[_index];
    }
}
