import type { DerivationLanguage, Transform } from 'src/types';

import { isArray } from 'lodash';

import { stripPathing } from 'src/utils/misc-utils';

// Constants for part of the templates down below
const key = ['/your_key'];
const schema = {
    type: 'object',
    properties: { your_key: { type: 'string' } },
    required: ['your_key'],
};

interface TemplateOptions {
    templateFiles?: boolean;
}

const formatSqlTransforms = (
    source: string,
    entityName: string,
    templateFiles?: boolean
): Transform => {
    const tableName = stripPathing(source);

    return {
        name: tableName,
        source,
        lambda: templateFiles ? `${entityName}.lambda.${tableName}.sql` : '',
        shuffle: 'any',
    };
};

const generateSqlTemplate = (
    entityName: string,
    sourceCollections: Set<string> | string[],
    options?: TemplateOptions
) => {
    const templateFiles = options?.templateFiles;

    const transforms = Array.from(sourceCollections).map((source) =>
        formatSqlTransforms(source, entityName, templateFiles)
    );

    const sqlite = templateFiles
        ? { migrations: [`${entityName}.migration.0.sql`] }
        : {};

    return {
        schema,
        key,
        derive: {
            // TODO (transforms) what do we make this base here?
            //  there could be multiple bases
            using: { sqlite },
            transforms,
        },
    };
};

const formatTsTransforms = (source: string) => {
    const baseName = stripPathing(source);

    return {
        name: `${baseName}`,
        shuffle: 'any',
        source,
    };
};

const generateTsTemplate = (
    entityName: string,
    sourceCollections: Set<string> | string[]
) => {
    const transforms = isArray(sourceCollections)
        ? sourceCollections.map(formatTsTransforms)
        : Array.from(sourceCollections).map(formatTsTransforms);

    return {
        schema,
        key,
        derive: {
            using: { typescript: { module: `${entityName}.ts` } },
            transforms,
        },
    };
};

export const generateInitialSpec = (
    language: DerivationLanguage,
    entityName: string,
    sourceCollections: Set<string> | string[],
    options?: TemplateOptions
) => {
    const strippedEntityName = stripPathing(entityName);

    switch (language) {
        case 'typescript':
            return generateTsTemplate(strippedEntityName, sourceCollections);
        default:
            return generateSqlTemplate(
                strippedEntityName,
                sourceCollections,
                options
            );
    }
};
